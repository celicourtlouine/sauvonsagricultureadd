import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());
const avatar = await vite.ssrLoadModule('/functions/api/auth/avatar.ts');

async function tokenHash(token) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function fixture() {
  const tokens = { one: 'a'.repeat(64), two: 'b'.repeat(64) };
  const hashes = { [await tokenHash(tokens.one)]: 'one', [await tokenHash(tokens.two)]: 'two' };
  const profiles = { one: null, two: null };
  const objects = new Map();
  const db = {
    prepare(query) {
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        async all() {
          if (query.includes('FROM auth_sessions')) {
            const id = hashes[values[0]];
            return { results: id ? [{ id, email: `${id}@example.test`, full_name: id }] : [] };
          }
          if (query.includes('SELECT avatar_url')) return { results: [{ avatar_url: profiles[values[0]] }] };
          if (query.includes('UPDATE user_profiles')) {
            const [next, id, previous] = values;
            if (profiles[id] !== previous) return { results: [] };
            profiles[id] = next;
            return { results: [{ id }] };
          }
          throw new Error(`Unexpected query: ${query}`);
        },
      };
    },
  };
  const bucket = {
    async put(key, bytes, options) { objects.set(key, { bytes, contentType: options.httpMetadata.contentType }); },
    async get(key) {
      const object = objects.get(key);
      return object ? { body: new Blob([object.bytes]).stream(), httpMetadata: { contentType: object.contentType } } : null;
    },
    async delete(key) { objects.delete(key); },
  };
  return { tokens, profiles, objects, env: { DB: db, AVATARS: bucket } };
}

function request(method, token, body, suffix = '') {
  const headers = { Origin: 'https://example.test' };
  if (token) headers.Cookie = `sla_session=${token}`;
  return new Request(`https://example.test/api/auth/avatar${suffix}`, { method, headers, body });
}

function image(bytes = [137, 80, 78, 71, 13, 10, 26, 10], type = 'image/png') {
  const form = new FormData();
  form.set('file', new File([new Uint8Array(bytes)], 'photo.png', { type }));
  return form;
}

test('private avatars can be uploaded, replaced and deleted only by their owner', async () => {
  const f = await fixture();
  assert.equal((await avatar.onRequestGet({ request: request('GET'), env: f.env })).status, 401);
  assert.equal((await avatar.onRequestPost({ request: request('POST', f.tokens.one, image()), env: f.env })).status, 200);
  const firstKey = f.profiles.one;
  assert.equal(f.objects.size, 1);
  const other = await avatar.onRequestGet({ request: request('GET', f.tokens.two, undefined, '?image=1'), env: f.env });
  assert.equal(other.status, 404);
  const shown = await avatar.onRequestGet({ request: request('GET', f.tokens.one, undefined, '?image=1'), env: f.env });
  assert.equal(shown.status, 200);
  assert.equal(shown.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(shown.headers.get('Content-Type'), 'image/png');
  assert.equal((await shown.arrayBuffer()).byteLength, 8);
  assert.equal((await avatar.onRequestPost({ request: request('POST', f.tokens.one, image()), env: f.env })).status, 200);
  assert.notEqual(f.profiles.one, firstKey);
  assert.equal(f.objects.size, 1);
  assert.equal((await avatar.onRequestDelete({ request: request('DELETE', f.tokens.two), env: f.env })).status, 404);
  assert.equal((await avatar.onRequestDelete({ request: request('DELETE', f.tokens.one), env: f.env })).status, 200);
  assert.equal(f.profiles.one, null);
  assert.equal(f.objects.size, 0);
});

test('avatar upload rejects invalid files and cross-origin requests', async () => {
  const f = await fixture();
  assert.equal((await avatar.onRequestPost({ request: request('POST', f.tokens.one, image([1, 2, 3])), env: f.env })).status, 415);
  assert.equal((await avatar.onRequestPost({ request: request('POST', f.tokens.one, image([1], 'image/svg+xml')), env: f.env })).status, 415);
  const crossOrigin = new Request('https://example.test/api/auth/avatar', {
    method: 'DELETE', headers: { Origin: 'https://other.example', Cookie: `sla_session=${f.tokens.one}` },
  });
  assert.equal((await avatar.onRequestDelete({ request: crossOrigin, env: f.env })).status, 403);
  assert.equal(f.objects.size, 0);
});

test('a concurrent profile update does not overwrite the latest avatar or leave a new object', async () => {
  const f = await fixture();
  const prepare = f.env.DB.prepare;
  f.env.DB.prepare = (query) => query.includes('UPDATE user_profiles')
    ? { bind() { return this; }, async all() { return { results: [] }; } }
    : prepare(query);
  const response = await avatar.onRequestPost({ request: request('POST', f.tokens.one, image()), env: f.env });
  assert.equal(response.status, 409);
  assert.equal(f.profiles.one, null);
  assert.equal(f.objects.size, 0);
});
