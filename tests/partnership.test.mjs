import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
  appType: 'custom',
});
after(() => vite.close());
const { onRequestPost } = await vite.ssrLoadModule('/functions/api/partnership.ts');

function database() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE partnership_rate_limits (key TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL, attempts INTEGER NOT NULL)');
  return {
    prepare(sql) {
      const statement = db.prepare(sql);
      return {
        bind(...values) {
          return {
            async all() { return { results: statement.all(...values) }; },
            async run() { return statement.run(...values); },
          };
        },
      };
    },
  };
}

const payload = {
  organisation: 'Example',
  contact: 'Example person',
  email: 'person@example.test',
  organisation_type: 'institution',
  subject: 'Partnership',
  message: 'A proposal.',
  company_alt: '',
};
const env = () => ({
  DB: database(),
  MICROSOFT_TENANT_ID: '11111111-1111-1111-1111-111111111111',
  MICROSOFT_CLIENT_ID: '22222222-2222-2222-2222-222222222222',
  MICROSOFT_CLIENT_SECRET: 'test-secret',
});
function request(body = payload, origin = 'https://example.test') {
  return new Request('https://example.test/api/partnership', {
    method: 'POST',
    headers: { Origin: origin, 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('sends a validated proposal through Graph and limits repeated submissions', async (t) => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    if (url.startsWith('https://login.microsoftonline.com/')) {
      return Response.json({ access_token: 'test-token' });
    }
    return new Response(null, { status: 202 });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const config = env();
  for (let i = 0; i < 5; i++) {
    assert.equal((await onRequestPost({ request: request(), env: config })).status, 200);
  }
  assert.equal((await onRequestPost({ request: request(), env: config })).status, 429);
  assert.equal(calls.length, 10);
  const mail = JSON.parse(calls[1].options.body).message;
  assert.equal(mail.toRecipients[0].emailAddress.address, 'partenariat@sauvagri.com');
  assert.equal(mail.replyTo[0].emailAddress.address, payload.email);
  assert.match(mail.body.content, /A proposal\./);
});

test('rejects invalid input and cross-origin requests without calling Microsoft', async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('Unexpected request'); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const config = env();
  assert.equal((await onRequestPost({ request: request(payload, 'https://other.test'), env: config })).status, 403);
  assert.equal((await onRequestPost({ request: request({ ...payload, email: 'invalid' }), env: config })).status, 400);
  assert.equal((await onRequestPost({ request: request({ ...payload, subject: 'a\r\nb' }), env: config })).status, 400);
  assert.equal((await onRequestPost({ request: request({ ...payload, company_alt: 'spam' }), env: config })).status, 400);
});

test('reports configuration and Microsoft failures instead of claiming success', async (t) => {
  const config = env();
  assert.equal((await onRequestPost({ request: request(), env: { ...config, MICROSOFT_CLIENT_SECRET: '' } })).status, 503);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 500 });
  t.after(() => { globalThis.fetch = originalFetch; });
  assert.equal((await onRequestPost({ request: request(), env: config })).status, 503);
});
