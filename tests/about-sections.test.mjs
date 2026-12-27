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
const { onRequestPut } = await vite.ssrLoadModule('/functions/api/about/sections.ts');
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

function request(body) {
  return new Request('https://example.test/api/about/sections', {
    method: 'PUT',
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
