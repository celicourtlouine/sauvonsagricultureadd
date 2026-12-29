import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());
const { onRequestGet, onRequestPut } = await vite.ssrLoadModule('/functions/api/editorial-standards.ts');

function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync('schema_d1.sql', 'utf8'));
  sqlite.exec(readFileSync('migrations/0004_editorial_standards.sql', 'utf8'));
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
  return { db, sqlite };
}

const section = (id, title) => ({
  id, title_fr: title, title_en: '', body_fr: '**Important**\n\n- Premier\n- Second', body_en: '',
});
const request = (sections, origin = 'https://example.test', cookie = `sla_session=${'a'.repeat(64)}`) =>
  new Request('https://example.test/api/editorial-standards', {
    method: 'PUT',
    headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sections }),
  });

test('creates, reorders, edits and removes sections while retaining rich text', async () => {
  const { db, sqlite } = setup();
  try {
    const load = async () => (await (await onRequestGet({ env: { DB: db } })).json()).sections;
    const save = async (sections) => onRequestPut({ request: request(sections), env: { DB: db } });
    assert.deepEqual(await load(), []);
    assert.equal((await save([section('a', 'Introduction'), section('b', 'Plaintes')])).status, 200);
    let rows = await load();
    assert.deepEqual(rows.map((row) => row.title_fr), ['Introduction', 'Plaintes']);
    assert.equal(rows[0].body_fr, '**Important**\n\n- Premier\n- Second');
    assert.equal((await save([{ ...section('b', 'Plaintes modifiées'), title_en: 'Complaints' }, section('a', 'Introduction')])).status, 200);
    rows = await load();
    assert.deepEqual(rows.map((row) => row.id), ['b', 'a']);
    assert.equal(rows[0].title_en, 'Complaints');
    assert.equal((await save([section('a', 'Introduction')])).status, 200);
    assert.deepEqual((await load()).map((row) => row.id), ['a']);
    assert.equal((await save([])).status, 200);
    assert.deepEqual(await load(), []);
  } finally {
    sqlite.close();
  }
});

test('rejects invalid or unauthorized saves without changing existing content', async () => {
  const { db, sqlite } = setup();
  try {
    await onRequestPut({ request: request([section('a', 'Conservé')]), env: { DB: db } });
    for (const invalid of [[section('a', '')], [section('a', 'Un'), section('a', 'Deux')], [{ ...section('a', 'Titre'), body_fr: '' }]]) {
      assert.equal((await onRequestPut({ request: request(invalid), env: { DB: db } })).status, 400);
    }
    assert.equal((await onRequestPut({ request: request([], 'https://other.test'), env: { DB: db } })).status, 403);
    assert.equal((await onRequestPut({ request: request([], 'https://example.test', ''), env: { DB: db } })).status, 401);
    assert.equal(sqlite.prepare('SELECT title_fr FROM editorial_standards').get().title_fr, 'Conservé');
  } finally {
    sqlite.close();
  }
});

test('rolls back all changes when a section cannot be saved', async () => {
  const { db, sqlite } = setup();
  try {
    await onRequestPut({ request: request([section('a', 'Conservé')]), env: { DB: db } });
    sqlite.exec("CREATE TRIGGER reject_test BEFORE INSERT ON editorial_standards WHEN NEW.id = 'fail' BEGIN SELECT RAISE(ABORT, 'test failure'); END");
    const response = await onRequestPut({
      request: request([section('b', 'Nouveau'), section('fail', 'Échec')]), env: { DB: db },
    });
    assert.equal(response.status, 500);
    assert.deepEqual(sqlite.prepare('SELECT id, title_fr FROM editorial_standards').all().map((row) => ({ ...row })), [
      { id: 'a', title_fr: 'Conservé' },
    ]);
  } finally {
    sqlite.close();
  }
});
