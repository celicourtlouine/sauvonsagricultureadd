import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
  appType: 'custom',
});
after(() => vite.close());
const { onRequestPut, onRequestDelete } = await vite.ssrLoadModule('/functions/api/about/sections.ts');
const { onRequestGet } = await vite.ssrLoadModule('/functions/api/about.ts');
const upload = await vite.ssrLoadModule('/functions/api/upload.ts');
const schema = readFileSync('schema_d1.sql', 'utf8');
const migration = readFileSync('migrations/0003_about_sections.sql', 'utf8');

function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(schema);
  sqlite.exec('DROP TABLE about_sections');
  sqlite.exec("INSERT INTO about_page (id, title_fr, team_title_fr) VALUES (1, 'Identité', 'Équipe')");
  sqlite.exec(migration);
  sqlite.exec(migration);
  const db = {
    prepare(query) {
      return {
        query,
        values: [],
        bind(...values) { this.values = values; return this; },
        async all() {
          if (query.includes('FROM auth_sessions')) {
            return { results: [{ id: 'editor', email: 'editor@example.test', full_name: 'Editor' }] };
          }
          if (query.includes('FROM editor_profiles')) {
            return { results: [{ user_id: 'editor', email: 'editor@example.test', full_name: 'Editor', role: 'chef', status: 'approved' }] };
          }
          return { results: sqlite.prepare(query).all(...this.values) };
        },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        for (const statement of statements) sqlite.prepare(statement.query).run(...statement.values);
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return { sqlite, db };
}

function request(body, method = 'PUT') {
  return new Request('https://example.test/api/about/sections', {
    method,
    headers: {
      Origin: 'https://example.test',
      Cookie: `sla_session=${'a'.repeat(64)}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

const member = (id, name) => ({
  id, kind: 'team', sort_order: 1, meta: '', title_fr: name, title_en: null,
  subtitle_fr: '', subtitle_en: null, text_fr: 'Présentation', text_en: null,
  image_path: 'about/team/photo.webp', image_url: null,
});
const payload = (section, changes = {}) => ({
  section, visible: true, fields: {}, blocks: [], deleted: [], image_path: null, image_url: null,
  ...changes,
});

test('returns the latest saved section and disables caching', async () => {
  const { sqlite, db } = setup();
  try {
    const env = { DB: db };
    const read = () => onRequestGet({ env, request: new Request('https://example.test/api/about') });
    const initial = await read();
    assert.equal(initial.headers.get('Cache-Control'), 'no-store');
    assert.equal((await initial.json()).page.title_fr, 'Identité');
    assert.equal((await onRequestPut({
      request: request(payload('identity', { fields: { title_fr: 'Nouveau titre' } })), env,
    })).status, 200);
    const updated = await (await read()).json();
    assert.equal(updated.page.title_fr, 'Nouveau titre');
    assert.equal(updated.sections.find((section) => section.section === 'identity').configured, 1);
  } finally {
    sqlite.close();
  }
});

test('section saves and removals preserve other sections and member images', async () => {
  const { sqlite, db } = setup();
  try {
    const save = async (data) => onRequestPut({ request: request(data), env: { DB: db } });
    assert.equal((await save(payload('team', {
      fields: { team_title_fr: 'Notre équipe' }, blocks: [member('m1', 'Alice')],
    }))).status, 200);
    assert.equal((await save(payload('funding', {
      fields: { funding_title_fr: 'Financement' }, image_path: 'about/funding/photo.webp',
    }))).status, 200);
    assert.equal((await save(payload('team', { visible: false }))).status, 200);
    assert.equal(sqlite.prepare("SELECT visible FROM about_sections WHERE section = 'team'").get().visible, 0);
    assert.equal(sqlite.prepare("SELECT image_path FROM about_blocks WHERE id = 'm1'").get().image_path, 'about/team/photo.webp');
    assert.equal(sqlite.prepare("SELECT image_path FROM about_sections WHERE section = 'funding'").get().image_path, 'about/funding/photo.webp');
    assert.equal(sqlite.prepare('SELECT title_fr FROM about_page WHERE id = 1').get().title_fr, 'Identité');
    assert.equal((await save(payload('team', { deleted: ['m1'] }))).status, 200);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS count FROM about_blocks WHERE kind = 'team'").get().count, 0);
    assert.equal(sqlite.prepare("SELECT visible FROM about_sections WHERE section = 'team'").get().visible, 1);
    assert.equal(sqlite.prepare("SELECT visible FROM about_sections WHERE section = 'funding'").get().visible, 1);
    assert.equal((await save(payload('values', { visible: false }))).status, 200);
    assert.equal(sqlite.prepare("SELECT configured FROM about_sections WHERE section = 'values'").get().configured, 0);
  } finally {
    sqlite.close();
  }
});

test('removes only the selected section image without changing visibility or content', async () => {
  const { sqlite, db } = setup();
  try {
    sqlite.exec("UPDATE about_page SET hero_path = 'r2:hero', hero_url = NULL, story_image_path = 'r2:story', story_image_url = NULL, story1_fr = 'Texte conservé'");
    sqlite.exec("INSERT INTO about_sections VALUES ('work', 0, 1, 'r2:work', NULL), ('values', 1, 1, 'r2:values', NULL)");
    const remove = (body) => onRequestDelete({ request: request(body, 'DELETE'), env: { DB: db } });

    assert.equal((await remove({ section: 'identity', image: 'hero' })).status, 200);
    const identity = sqlite.prepare('SELECT hero_path, hero_url, story_image_path, story1_fr FROM about_page').get();
    assert.deepEqual({ ...identity }, { hero_path: null, hero_url: '', story_image_path: 'r2:story', story1_fr: 'Texte conservé' });
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS count FROM about_sections WHERE section = 'identity'").get().count, 0);

    assert.equal((await remove({ section: 'identity', image: 'story' })).status, 200);
    assert.equal(sqlite.prepare('SELECT story_image_path FROM about_page').get().story_image_path, null);
    assert.equal((await remove({ section: 'work', image: 'section' })).status, 200);
    const work = sqlite.prepare("SELECT visible, configured, image_path, image_url FROM about_sections WHERE section = 'work'").get();
    assert.deepEqual({ ...work }, { visible: 0, configured: 1, image_path: null, image_url: null });
    assert.equal(sqlite.prepare("SELECT image_path FROM about_sections WHERE section = 'values'").get().image_path, 'r2:values');
    assert.equal((await remove({ section: 'team', image: 'section' })).status, 400);
    assert.equal((await remove({ section: 'identity', image: 'section' })).status, 400);
  } finally {
    sqlite.close();
  }
});

test('removing an unconfigured image does not configure the section', async () => {
  const { sqlite, db } = setup();
  try {
    sqlite.exec('DELETE FROM about_page');
    const remove = (body) => onRequestDelete({ request: request(body, 'DELETE'), env: { DB: db } });
    assert.equal((await remove({ section: 'identity', image: 'hero' })).status, 200);
    assert.equal(sqlite.prepare('SELECT hero_url FROM about_page').get().hero_url, '');
    assert.equal((await remove({ section: 'funding', image: 'section' })).status, 200);
    const funding = sqlite.prepare("SELECT visible, configured, image_path FROM about_sections WHERE section = 'funding'").get();
    assert.deepEqual({ ...funding }, { visible: 1, configured: 0, image_path: null });
  } finally {
    sqlite.close();
  }
});

test('rejects cross-section fields and does not delete blocks of another kind', async () => {
  const { sqlite, db } = setup();
  try {
    const save = async (data) => onRequestPut({ request: request(data), env: { DB: db } });
    await save(payload('team', { blocks: [member('m1', 'Alice')] }));
    assert.equal((await save(payload('funding', { fields: { team_title_fr: 'Incorrect' } }))).status, 400);
    assert.equal((await save(payload('funding', { deleted: ['m1'] }))).status, 200);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS count FROM about_blocks WHERE id = 'm1'").get().count, 1);
  } finally {
    sqlite.close();
  }
});

test('rolls back the whole section if a block id belongs to another kind', async () => {
  const { sqlite, db } = setup();
  try {
    const save = async (data) => onRequestPut({ request: request(data), env: { DB: db } });
    await save(payload('team', { blocks: [member('m1', 'Alice')] }));
    const response = await save(payload('funding', {
      fields: { funding_title_fr: 'Ne doit pas être enregistré' },
      blocks: [{ ...member('m1', 'Conflit'), kind: 'funding' }],
    }));
    assert.equal(response.status, 500);
    assert.equal(sqlite.prepare('SELECT funding_title_fr FROM about_page WHERE id = 1').get().funding_title_fr, null);
    assert.equal(sqlite.prepare("SELECT kind FROM about_blocks WHERE id = 'm1'").get().kind, 'team');
  } finally {
    sqlite.close();
  }
});

test('work and values images are uploaded, saved, read and removed independently', async () => {
  const { sqlite, db } = setup();
  const objects = new Map();
  const env = {
    DB: db,
    BUCKET: {
      async put(key, bytes) { objects.set(key, bytes); },
      async delete(key) { objects.delete(key); },
    },
  };
  try {
    const keys = {};
    for (const section of ['work', 'values']) {
      const form = new FormData();
      form.set('file', new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], 'photo.png', { type: 'image/png' }));
      form.set('folder', `about/${section}`);
      const response = await upload.onRequestPost({
        request: new Request('https://example.test/api/upload', {
          method: 'POST',
          headers: { Origin: 'https://example.test', Cookie: `sla_session=${'a'.repeat(64)}` },
          body: form,
        }),
        env,
      });
      assert.equal(response.status, 200);
      keys[section] = (await response.json()).key;
      assert.match(keys[section], new RegExp(`^r2:about/${section}/`));
      assert.equal((await onRequestPut({
        request: request(payload(section, { image_path: keys[section] })), env,
      })).status, 200);
    }

    const loaded = await (await onRequestGet({ env, request: new Request('https://example.test/api/about') })).json();
    assert.equal(loaded.sections.find((section) => section.section === 'work').image_path, keys.work);
    assert.equal(loaded.sections.find((section) => section.section === 'values').image_path, keys.values);
    assert.equal((await onRequestPut({
      request: request(payload('values', { visible: false })), env,
    })).status, 200);
    assert.equal(sqlite.prepare("SELECT image_path FROM about_sections WHERE section = 'values'").get().image_path, keys.values);
    assert.equal((await onRequestPut({
      request: request(payload('work')), env,
    })).status, 200);
    assert.equal(sqlite.prepare("SELECT image_path FROM about_sections WHERE section = 'work'").get().image_path, null);
    assert.equal(sqlite.prepare("SELECT image_path FROM about_sections WHERE section = 'values'").get().image_path, keys.values);

    for (const key of Object.values(keys)) {
      const response = await upload.onRequestDelete({
        request: new Request(`https://example.test/api/upload?key=${encodeURIComponent(key)}`, {
          method: 'DELETE', headers: { Origin: 'https://example.test', Cookie: `sla_session=${'a'.repeat(64)}` },
        }),
        env,
      });
      assert.equal(response.status, 200);
    }
    assert.equal(objects.size, 0);
  } finally {
    sqlite.close();
  }
});

test('work and values accept image URLs but unrelated sections reject images', async () => {
  const { sqlite, db } = setup();
  try {
    for (const section of ['work', 'values']) {
      const url = `https://example.test/${section}.png`;
      const response = await onRequestPut({
        request: request(payload(section, { image_url: url })), env: { DB: db },
      });
      assert.equal(response.status, 200);
      assert.equal(sqlite.prepare('SELECT image_url FROM about_sections WHERE section = ?').get(section).image_url, url);
    }
    const response = await onRequestPut({
      request: request(payload('team', { image_url: 'https://example.test/team.png' })), env: { DB: db },
    });
    assert.equal(response.status, 400);
  } finally {
    sqlite.close();
  }
});
