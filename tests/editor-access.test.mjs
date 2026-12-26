import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
  appType: 'custom',
});
after(() => vite.close());
const { onRequestPost: login } = await vite.ssrLoadModule('/functions/api/auth/login.ts');
const { onRequestGet: editorSession } = await vite.ssrLoadModule('/functions/api/auth/editor-session.ts');
const { hashPassword, requireApprovedEditor } = await vite.ssrLoadModule('/functions/_auth.ts');
const { hasApprovedEditorSession } = await vite.ssrLoadModule('/src/lib/d1Auth.ts');
const password = 'example-password';
const passwordHash = await hashPassword(password);

function database(profile) {
  const writes = [];
  return {
    writes,
    prepare(query) {
      return {
        bind() { return this; },
        async all() {
          if (query.includes('FROM auth_login_attempts')) return { results: [] };
          if (query.includes('SELECT id, email, password_hash')) {
            return { results: [{ id: 'user-1', email: 'user@example.test', password_hash: passwordHash }] };
          }
          if (query.includes('FROM editor_profiles')) return { results: profile ? [profile] : [] };
          if (query.includes('FROM auth_sessions')) {
            return { results: [{ id: 'user-1', email: 'user@example.test', full_name: 'Example' }] };
          }
          if (query.includes('FROM user_profiles')) return { results: [] };
          throw new Error(`Unexpected query: ${query}`);
        },
        async run() { writes.push(query); },
      };
    },
  };
}

function loginRequest(editorial, suppliedPassword = password) {
  return new Request('https://example.test/api/auth/login', {
    method: 'POST',
    headers: { Origin: 'https://example.test', 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: suppliedPassword, editorial }),
  });
}

const profile = (role, status) => ({
  user_id: 'user-1', email: 'user@example.test', full_name: 'Example', role, status,
});

test('editorial login requires an approved editor or chief before creating a session', async () => {
  for (const entry of [
    { profile: null, status: 403 },
    { profile: profile('redacteur', 'pending'), status: 403 },
    { profile: profile('redacteur', 'blocked'), status: 403 },
    { profile: profile('other', 'approved'), status: 403 },
    { profile: profile('redacteur', 'approved'), status: 200 },
    { profile: profile('chef', 'approved'), status: 200 },
  ]) {
    const db = database(entry.profile);
    const response = await login({ request: loginRequest(true), env: { DB: db } });
    assert.equal(response.status, entry.status);
    assert.equal(db.writes.some((query) => query.includes('INSERT INTO auth_sessions')), entry.status === 200);
    assert.equal(response.headers.has('Set-Cookie'), entry.status === 200);
  }
});

test('reader login remains available and an incorrect password is rejected', async () => {
  const reader = await login({ request: loginRequest(false), env: { DB: database(null) } });
  assert.equal(reader.status, 200);
  const invalid = await login({
    request: loginRequest(true, 'incorrect'),
    env: { DB: database(profile('chef', 'approved')) },
  });
  assert.equal(invalid.status, 401);
});

test('checking an existing reader session does not create an editorial profile', async () => {
  const db = database(null);
  const request = new Request('https://example.test/api/auth/editor-session', {
    headers: { Cookie: `sla_session=${'a'.repeat(64)}` },
  });
  const response = await editorSession({ request, env: { DB: db } });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).profile, null);
  assert.deepEqual(db.writes, []);
});

test('an existing reader session cannot access protected editorial endpoints', async () => {
  const request = new Request('https://example.test/api/articles?editor=true', {
    headers: { Cookie: `sla_session=${'a'.repeat(64)}` },
  });

  for (const editor of [null, profile('redacteur', 'pending'), profile('chef', 'blocked')]) {
    const result = await requireApprovedEditor({ request, env: { DB: database(editor) } });
    assert.ok(result instanceof Response);
    assert.equal(result.status, 403);
  }
  const result = await requireApprovedEditor({
    request,
    env: { DB: database(profile('redacteur', 'approved')) },
  });
  assert.equal(result.profile.role, 'redacteur');
});

test('editor-only controls require an approved profile for the current session', async (t) => {
  let session = null;
  let editorProfile = null;
  let editorUserId = 'user-1';
  let profileRequests = 0;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === '/api/auth/session') return Response.json({ session });
    if (url === '/api/auth/editor-session') {
      profileRequests += 1;
      return Response.json({ session: { user: { id: editorUserId } }, profile: editorProfile });
    }
    throw new Error(`Unexpected request: ${url}`);
  });

  assert.equal(await hasApprovedEditorSession(), false);
  assert.equal(profileRequests, 0);
  session = { user: { id: 'user-1' } };
  for (const candidate of [
    null,
    profile('redacteur', 'pending'),
    profile('chef', 'blocked'),
    profile('other', 'approved'),
    { ...profile('redacteur', 'approved'), user_id: 'another-user' },
  ]) {
    editorProfile = candidate;
    assert.equal(await hasApprovedEditorSession(), false);
  }
  editorProfile = profile('redacteur', 'approved');
  editorUserId = 'another-user';
  assert.equal(await hasApprovedEditorSession(), false);
  editorUserId = 'user-1';
  assert.equal(await hasApprovedEditorSession(), true);
  editorProfile = profile('chef', 'approved');
  assert.equal(await hasApprovedEditorSession(), true);
});
