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
const { onRequestPost: sendContact } = await vite.ssrLoadModule('/functions/api/contact.ts');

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
  CLOUDFLARE_ACCOUNT_ID: '11111111111111111111111111111111',
  CLOUDFLARE_EMAIL_API_TOKEN: 'test-secret',
  CONTACT_FROM: 'contact@example.test',
});
function request(body = payload, origin = 'https://example.test') {
  return new Request('https://example.test/api/partnership', {
    method: 'POST',
    headers: { Origin: origin, 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('sends a validated proposal through Cloudflare and limits repeated submissions', async (t) => {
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
  assert.equal(calls[0].url, 'https://api.cloudflare.com/client/v4/accounts/11111111111111111111111111111111/email/sending/send');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer test-secret');
  const mail = JSON.parse(calls[0].options.body);
  assert.deepEqual(mail.to, ['herlest181@gmail.com']);
  assert.equal(mail.from, 'contact@example.test');
  assert.equal(mail.reply_to, payload.email);
  assert.equal(mail.subject, 'Proposition de partenariat : Partnership');
  assert.match(mail.text, /A proposal\./);
});

test('rejects invalid input and cross-origin requests without sending mail', async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('Unexpected request'); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const config = env();
  assert.equal((await onRequestPost({ request: request(payload, 'https://other.test'), env: config })).status, 403);
  assert.equal((await onRequestPost({ request: request({ ...payload, email: 'invalid' }), env: config })).status, 400);
  assert.equal((await onRequestPost({ request: request({ ...payload, subject: 'a\r\nb' }), env: config })).status, 400);
  assert.equal((await onRequestPost({ request: request({ ...payload, company_alt: 'spam' }), env: config })).status, 400);
});

test('reports configuration and Cloudflare failures instead of claiming success', async (t) => {
  const config = env();
  assert.equal((await onRequestPost({ request: request(), env: { ...config, CLOUDFLARE_EMAIL_API_TOKEN: '' } })).status, 503);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 500 });
  t.after(() => { globalThis.fetch = originalFetch; });
  assert.equal((await onRequestPost({ request: request(), env: config })).status, 503);
});

test('preserves the contact form Cloudflare delivery after sharing the sender', async (t) => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json({ success: true, result: { message_id: 'test-id' } });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const contactRequest = new Request('https://example.test/api/contact', {
    method: 'POST',
    headers: { Origin: 'https://example.test', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ name: 'Example', email: payload.email, subject: 'Contact', message: payload.message }),
  });
  const response = await sendContact({ request: contactRequest, env: env() });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { code: 'OK' });
  const mail = JSON.parse(calls[0].options.body);
  assert.deepEqual(mail.to, ['herlest181@gmail.com']);
  assert.equal(mail.subject, 'Message du site : Contact');
  assert.match(mail.text, /person@example\.test/);
});
