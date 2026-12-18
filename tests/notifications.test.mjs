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
const notifications = await vite.ssrLoadModule('/functions/api/notifications.ts');
const newsletter = await vite.ssrLoadModule('/functions/api/newsletter.ts');

async function fixture() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('schema_d1.sql', 'utf8'));
  const token = 'a'.repeat(64);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  db.prepare("INSERT INTO users (id, email) VALUES ('user', 'reader@example.test')").run();
  db.prepare("INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, 'user', '2999-01-01T00:00:00.000Z')").run(hash);
  const binding = {
    prepare(query) {
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        async all() { return { results: db.prepare(query).all(...values) }; },
        async run() { return db.prepare(query).run(...values); },
      };
    },
  };
  const request = (authenticated = true) => new Request('https://example.test/api/notifications', {
    headers: authenticated ? { Cookie: `sla_session=${token}` } : {},
  });
  return { db, env: { DB: binding }, request };
}

test('requires a connected user with an active newsletter subscription', async () => {
  const f = await fixture();
  try {
    const anonymous = await notifications.onRequestGet({ request: f.request(false), env: f.env });
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.headers.get('Cache-Control'), 'private, no-store');
    assert.equal((await notifications.onRequestGet({ request: f.request(), env: f.env })).status, 403);
    f.db.exec("INSERT INTO newsletter_subscriptions (id, email, status) VALUES ('sub', 'READER@example.test', 'unsubscribed')");
    assert.equal((await notifications.onRequestGet({ request: f.request(), env: f.env })).status, 403);
    f.db.exec("UPDATE newsletter_subscriptions SET status = 'active'");
    const subscribed = await notifications.onRequestGet({ request: f.request(), env: f.env });
    assert.equal(subscribed.status, 200);
    assert.deepEqual(await subscribed.json(), { data: [] });
  } finally {
    f.db.close();
  }
});

test('newsletter signup requires explicit same-origin consent from a connected account', async () => {
  const f = await fixture();
  const post = (headers = {}) => new Request('https://example.test/api/notifications', {
    method: 'POST', headers,
  });
  try {
    assert.equal((await notifications.onRequestPost({ request: post(), env: f.env })).status, 403);
    assert.equal((await notifications.onRequestPost({ request: post({ Origin: 'https://example.test' }), env: f.env })).status, 401);
    assert.equal(f.db.prepare('SELECT COUNT(*) AS count FROM newsletter_subscriptions').get().count, 0);
    const cookie = f.request().headers.get('Cookie');
    const response = await notifications.onRequestPost({
      request: post({ Origin: 'https://example.test', Cookie: cookie }),
      env: f.env,
    });
    assert.equal(response.status, 200);
    assert.equal(f.db.prepare("SELECT status FROM newsletter_subscriptions WHERE email = 'reader@example.test'").get().status, 'active');
    assert.equal((await notifications.onRequestGet({ request: f.request(), env: f.env })).status, 200);
    f.db.exec("UPDATE newsletter_subscriptions SET status = 'unsubscribed', unsubscribed_at = '2026-01-01'");
    assert.equal((await notifications.onRequestPost({
      request: post({ Origin: 'https://example.test', Cookie: cookie }),
      env: f.env,
    })).status, 200);
    assert.deepEqual(
      { ...f.db.prepare('SELECT status, unsubscribed_at FROM newsletter_subscriptions').get() },
      { status: 'active', unsubscribed_at: null },
    );
  } finally {
    f.db.close();
  }
});

test('existing newsletter form still normalizes and activates subscriptions', async () => {
  const f = await fixture();
  try {
    const request = new Request('https://example.test/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ' Reader@Example.test ' }),
    });
    const response = await newsletter.onRequestPost({ request, env: f.env });
    assert.equal(response.status, 200);
    assert.deepEqual(
      { ...f.db.prepare('SELECT email, status FROM newsletter_subscriptions').get() },
      { email: 'reader@example.test', status: 'active' },
    );
  } finally {
    f.db.close();
  }
});

test('returns only the ten most recent published, non-deleted articles', async () => {
  const f = await fixture();
  try {
    f.db.exec("INSERT INTO newsletter_subscriptions (id, email, status) VALUES ('sub', 'reader@example.test', 'active')");
    const insert = f.db.prepare('INSERT INTO articles (id, slug, title_fr, title_en, status, is_deleted, published_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (let i = 1; i <= 12; i += 1) {
      insert.run(`id${i}`, `article-${i}`, `Article ${i}`, null, 'published', 0, `2026-01-${String(i).padStart(2, '0')}T12:00:00Z`);
    }
    insert.run('draft', 'draft', 'Draft', null, 'draft', 0, '2027-01-01T12:00:00Z');
    insert.run('deleted', 'deleted', 'Deleted', null, 'published', 1, '2027-01-01T12:00:00Z');
    const response = await notifications.onRequestGet({ request: f.request(), env: f.env });
    const body = await response.json();
    assert.equal(body.data.length, 10);
    assert.deepEqual(body.data.map((article) => article.slug), Array.from({ length: 10 }, (_, i) => `article-${12 - i}`));
    assert.deepEqual(Object.keys(body.data[0]).sort(), ['published_at', 'section', 'slug', 'title_en', 'title_fr']);
  } finally {
    f.db.close();
  }
});

test('reports database failures instead of returning an empty list', async () => {
  const f = await fixture();
  try {
    f.db.close();
    const response = await notifications.onRequestGet({ request: f.request(), env: f.env });
    assert.equal(response.status, 500);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  } finally {
    if (f.db.isOpen) f.db.close();
  }
});
