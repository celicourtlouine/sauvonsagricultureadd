import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());
const { onRequestPost } = await vite.ssrLoadModule('/functions/api/news-tips.ts');
const { onRequestPost: sendPartnership } = await vite.ssrLoadModule('/functions/api/partnership.ts');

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
  name: 'Example person',
  email: 'person@example.test',
  subject: 'A story',
  message: 'A news tip.',
  company_alt: '',
};
const env = () => ({
  DB: database(),
  CLOUDFLARE_ACCOUNT_ID: '11111111111111111111111111111111',
  CLOUDFLARE_EMAIL_API_TOKEN: 'test-secret',
  CONTACT_FROM: 'contact@example.test',
});
function request(body = payload, origin = 'https://example.test') {
  return new Request('https://example.test/api/news-tips', {
    method: 'POST',
    headers: { Origin: origin, 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('emails the story and limits repeated submissions independently', async (t) => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json({ success: true, result: { message_id: 'test-id' } });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const config = env();
  for (let i = 0; i < 5; i++) {
    assert.equal((await onRequestPost({ request: request(), env: config })).status, 200);
  }
  assert.equal((await onRequestPost({ request: request(), env: config })).status, 429);
  assert.equal(calls.length, 5);
  const mail = JSON.parse(calls[0].options.body);
  assert.equal(mail.reply_to, payload.email);
  assert.equal(mail.subject, 'Nouvelle partagée : A story');
  assert.match(mail.text, /Example person/);
  assert.match(mail.text, /A news tip\./);
  const partnership = {
    organisation: 'Example', contact: payload.name, email: payload.email, organisation_type: 'institution',
    subject: 'Partnership', message: 'A proposal.', company_alt: '',
  };
  assert.equal((await sendPartnership({ request: request(partnership), env: config })).status, 200);
  assert.equal(calls.length, 6);
});

test('rejects invalid requests, oversized bodies and cross-origin requests', async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('Unexpected request'); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const config = env();
  assert.equal((await onRequestPost({ request: request(payload, 'https://other.test'), env: config })).status, 403);
  for (const invalid of [
    { ...payload, name: '  ' },
    { ...payload, email: 'invalid' },
    { ...payload, subject: 'a\r\nb' },
    { ...payload, message: 'a'.repeat(501) },
    { ...payload, company_alt: 'spam' },
  ]) {
    assert.equal((await onRequestPost({ request: request(invalid), env: config })).status, 400);
  }
  assert.equal((await onRequestPost({ request: request({ ...payload, message: 'a'.repeat(8193) }), env: config })).status, 413);
});

test('reports email configuration and provider failures', async (t) => {
  const config = env();
  assert.equal((await onRequestPost({ request: request(), env: { ...config, CLOUDFLARE_EMAIL_API_TOKEN: '' } })).status, 503);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 500 });
  t.after(() => { globalThis.fetch = originalFetch; });
  assert.equal((await onRequestPost({ request: request(), env: config })).status, 503);
});
