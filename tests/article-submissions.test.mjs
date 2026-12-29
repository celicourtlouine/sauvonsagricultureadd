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
const { onRequestPost } = await vite.ssrLoadModule('/functions/api/article-submissions.ts');

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('CREATE TABLE partnership_rate_limits (key TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL, attempts INTEGER NOT NULL)');
  return {
    close: () => sqlite.close(),
    db: {
      prepare(sql) {
        const statement = sqlite.prepare(sql);
        return {
          bind(...values) {
            return {
              async all() { return { results: statement.all(...values) }; },
              async run() { return statement.run(...values); },
            };
          },
        };
      },
    },
  };
}

function docx() {
  const locals = [];
  const central = [];
  let offset = 0;
  for (const entry of ['[Content_Types].xml', 'word/document.xml']) {
    const name = Buffer.from(entry);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name);
    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(name.length, 28);
    record.writeUInt32LE(offset, 42);
    central.push(record, name);
    offset += local.length + name.length;
  }
  const centralBytes = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(2, 8);
  end.writeUInt16LE(2, 10);
  end.writeUInt32LE(centralBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBytes, end]);
}

const config = (db) => ({
  DB: db,
  CLOUDFLARE_ACCOUNT_ID: '11111111111111111111111111111111',
  CLOUDFLARE_EMAIL_API_TOKEN: 'test-secret',
  CONTACT_FROM: 'contact@example.test',
});
const pdf = Buffer.from('%PDF-1.7\nexample');
function request(options = {}) {
  const form = new FormData();
  form.set('name', options.name ?? 'Auteur');
  form.set('email', options.email ?? 'auteur@example.test');
  form.set('bio', options.bio ?? 'Présentation');
  form.set('title', options.title ?? 'Mon article');
  form.set('company_alt', options.trap ?? '');
  if (!options.noFile) form.set('file', new File([options.bytes ?? pdf], options.filename ?? 'article.pdf', { type: options.type ?? 'application/pdf' }));
  return new Request('https://example.test/api/article-submissions', {
    method: 'POST',
    headers: { Origin: options.origin ?? 'https://example.test', 'CF-Connecting-IP': '192.0.2.1' },
    body: form,
  });
}

test('emails PDF and DOCX documents with the selected author information', async (t) => {
  const { db, close } = database();
  t.after(close);
  const original = globalThis.fetch;
  const mails = [];
  globalThis.fetch = async (_url, options) => {
    mails.push(JSON.parse(options.body));
    return Response.json({ success: true, result: { message_id: 'accepted' } });
  };
  t.after(() => { globalThis.fetch = original; });
  assert.equal((await onRequestPost({ request: request(), env: config(db) })).status, 200);
  const word = docx();
  assert.equal((await onRequestPost({ request: request({ bytes: word, filename: 'example.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), env: config(db) })).status, 200);
  assert.equal(mails[0].reply_to, 'auteur@example.test');
  assert.match(mails[0].text, /Présentation/);
  assert.match(mails[0].subject, /Mon article/);
  assert.deepEqual(Buffer.from(mails[0].attachments[0].content, 'base64'), pdf);
  assert.equal(mails[0].attachments[0].filename, 'article.pdf');
  assert.deepEqual(Buffer.from(mails[1].attachments[0].content, 'base64'), word);
  assert.equal(mails[1].attachments[0].filename, 'article.docx');
});

test('enforces the 5 MiB limit, formats and form validation on the server', async (t) => {
  const { db, close } = database();
  t.after(close);
  let calls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async () => { calls++; return Response.json({ success: true, result: { message_id: 'accepted' } }); };
  t.after(() => { globalThis.fetch = original; });
  const send = async (options) => onRequestPost({ request: request(options), env: config(db) });
  const max = Buffer.alloc(5 * 1024 * 1024);
  pdf.copy(max);
  assert.equal((await send({ bytes: max })).status, 200);
  assert.equal((await send({ bytes: Buffer.alloc(max.length + 1) })).status, 413);
  const oversizedStream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(max.length + 65537));
      controller.close();
    },
  });
  const oversizedRequest = new Request('https://example.test/api/article-submissions', {
    method: 'POST',
    headers: { Origin: 'https://example.test', 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'multipart/form-data; boundary=test' },
    body: oversizedStream,
    duplex: 'half',
  });
  assert.equal((await onRequestPost({ request: oversizedRequest, env: config(db) })).status, 413);
  assert.equal((await send({ bytes: Buffer.from('not a pdf') })).status, 415);
  assert.equal((await send({ filename: 'fake.docx', bytes: Buffer.from('PK\x03\x04invalid') })).status, 415);
  assert.equal((await send({ filename: 'file.txt' })).status, 415);
  assert.equal((await send({ noFile: true })).status, 400);
  assert.equal((await send({ email: 'bad' })).status, 400);
  assert.equal((await send({ title: 'Title\r\nExtra' })).status, 400);
  assert.equal((await send({ trap: 'spam' })).status, 400);
  assert.equal((await send({ origin: 'https://other.test' })).status, 403);
  assert.equal(calls, 1);
});

test('limits repeated submissions and reports provider failure', async (t) => {
  const { db, close } = database();
  t.after(close);
  let calls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async () => { calls++; return Response.json({ success: true, result: { message_id: 'accepted' } }); };
  t.after(() => { globalThis.fetch = original; });
  for (let i = 0; i < 5; i++) {
    assert.equal((await onRequestPost({ request: request(), env: config(db) })).status, 200);
  }
  assert.equal((await onRequestPost({ request: request(), env: config(db) })).status, 429);
  assert.equal(calls, 5);
  const second = database();
  t.after(second.close);
  globalThis.fetch = async () => new Response(null, { status: 500 });
  assert.equal((await onRequestPost({ request: request(), env: config(second.db) })).status, 503);
  globalThis.fetch = async () => Response.json({
    success: true, result: { message_id: 'accepted', suppressed_recipients: ['recipient@example.test'] },
  });
  assert.equal((await onRequestPost({ request: request(), env: config(second.db) })).status, 503);
  assert.equal((await onRequestPost({ request: request(), env: { ...config(second.db), CLOUDFLARE_EMAIL_API_TOKEN: '' } })).status, 503);
});
