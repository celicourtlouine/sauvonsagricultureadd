import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false, optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false }, appType: 'custom',
});
after(() => vite.close());
const api = await vite.ssrLoadModule('/functions/api/catalog/[kind].ts');
const upload = await vite.ssrLoadModule('/functions/api/upload.ts');

function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  const oldSchema = readFileSync('schema_d1.sql', 'utf8')
    .replace("'subscription', 'book', 'video', 'podcast', 'tool', 'other'", "'subscription', 'book', 'video', 'podcast', 'tool'");
  sqlite.exec(oldSchema);
  sqlite.exec("DELETE FROM product_categories WHERE id='cat-general'");
  sqlite.exec("INSERT INTO users (id, email, password_hash) VALUES ('editor', 'editor@example.test', 'hash')");
  const db = {
    prepare(query) {
      return {
        values: [],
        bind(...values) { this.values = values; return this; },
        async all() {
          if (query.includes('FROM auth_sessions')) return { results: [{ id: 'editor', email: 'editor@example.test' }] };
          if (query.includes('FROM editor_profiles')) return { results: [{ user_id: 'editor', email: 'editor@example.test', full_name: 'Editor', role: 'chef', status: 'approved' }] };
          return { results: sqlite.prepare(query).all(...this.values) };
        },
        async run() { return sqlite.prepare(query).run(...this.values); },
      };
    },
  };
  return { db, sqlite };
}

const migration = readFileSync('migrations/0005_catalog_products.sql', 'utf8');
const data = {
  name_fr: 'Exemple', name_en: '', description_fr: 'Description', description_en: '',
  image: '', visible: true, website: 'https://example.test', price: 250, stock: 3, physical: true,
};
function request(kind, method = 'GET', body, id, cookie = `sla_session=${'a'.repeat(64)}`, origin = 'https://example.test') {
  const query = id ? `?id=${id}` : '';
  return new Request(`https://example.test/api/catalog/${kind}${query}`, {
    method, headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

test('migration preserves products, order items and foreign keys', () => {
  const { sqlite } = setup();
  try {
    sqlite.exec(`INSERT INTO orders (id, order_number, customer_name, customer_email, subtotal_htg, total_htg)
      VALUES ('order-1', 'N1', 'Customer', 'customer@example.test', 2800, 2800);
      INSERT INTO order_items (id, order_id, product_id, product_name_fr, product_name_en, product_slug, unit_price_htg, subtotal_htg, total_htg)
      VALUES ('item-1', 'order-1', 'prod-sub-annuel', 'Nom', 'Name', 'slug', 2800, 2800, 2800);`);
    sqlite.exec(migration);
    assert.equal(sqlite.prepare("SELECT product_id FROM order_items WHERE id='item-1'").get().product_id, 'prod-sub-annuel');
    assert.equal(sqlite.prepare("SELECT name_fr FROM products WHERE id='prod-sub-annuel'").get().name_fr, 'Abonnement Numérique Annuel');
    assert.deepEqual(sqlite.prepare('PRAGMA foreign_key_check').all(), []);
    assert.equal(sqlite.prepare("SELECT count(*) AS n FROM product_categories WHERE id='cat-general'").get().n, 1);
  } finally { sqlite.close(); }
});

test('manages public partners and products, preserving reserved stock and past order references', async () => {
  const { sqlite, db } = setup();
  try {
    sqlite.exec(migration);
    for (const kind of ['partners', 'products']) {
      const folder = kind === 'partners' ? 'partners/logos' : 'products/images';
      const withImage = { ...data, image: `r2:${folder}/00000000-0000-4000-8000-000000000001.png` };
      const create = await api.onRequestPost({ request: request(kind, 'POST', withImage), env: { DB: db } });
      assert.equal(create.status, 201);
      const { id } = await create.json();
      const list = async () => (await (await api.onRequestGet({ request: request(kind), env: { DB: db } })).json()).data;
      assert.ok((await list()).some((row) => row.id === id && row.name_fr === 'Exemple'));
      assert.equal((await api.onRequestPut({ request: request(kind, 'PUT', { ...data, name_fr: 'Modifié', visible: false }, id), env: { DB: db } })).status, 200);
      assert.ok(!(await list()).some((row) => row.id === id));
      const saved = sqlite.prepare(kind === 'partners' ? 'SELECT logo_url AS image FROM partners WHERE id = ?' : 'SELECT featured_image AS image FROM products WHERE id = ?').get(id);
      assert.equal(saved.image, '');
      const editorRequest = new Request(`https://example.test/api/catalog/${kind}?editor=true`, { headers: { Cookie: `sla_session=${'a'.repeat(64)}` } });
      const editorRows = (await (await api.onRequestGet({ request: editorRequest, env: { DB: db } })).json()).data;
      assert.ok(editorRows.some((row) => row.id === id && row.name_fr === 'Modifié'));
      if (kind === 'products') {
        sqlite.prepare('UPDATE products SET stock_reserved = 2 WHERE id = ?').run(id);
        assert.equal((await api.onRequestPut({ request: request(kind, 'PUT', { ...data, stock: 1 }, id), env: { DB: db } })).status, 400);
        assert.equal(sqlite.prepare('SELECT stock_quantity FROM products WHERE id = ?').get(id).stock_quantity, 3);
        sqlite.exec("INSERT INTO orders (id, order_number, customer_name, customer_email, subtotal_htg, total_htg) VALUES ('order-1', 'N1', 'Customer', 'customer@example.test', 250, 250)");
        sqlite.prepare(`INSERT INTO order_items (id, order_id, product_id, product_name_fr, product_name_en, product_slug, unit_price_htg, subtotal_htg, total_htg)
          VALUES ('item-1', 'order-1', ?, 'Nom', 'Name', 'slug', 250, 250, 250)`).run(id);
      }
      assert.equal((await api.onRequestDelete({ request: request(kind, 'DELETE', undefined, id), env: { DB: db } })).status, 200);
      assert.equal(await api.onRequestDelete({ request: request(kind, 'DELETE', undefined, id), env: { DB: db } }).then((response) => response.status), 404);
      if (kind === 'products') {
        assert.equal(sqlite.prepare('SELECT is_deleted FROM products WHERE id = ?').get(id).is_deleted, 1);
        assert.equal(sqlite.prepare("SELECT product_id FROM order_items WHERE id='item-1'").get().product_id, id);
      }
      else assert.equal(sqlite.prepare('SELECT count(*) AS n FROM partners WHERE id = ?').get(id).n, 0);
    }
  } finally { sqlite.close(); }
});

test('migration refuses to drop unexpected dependencies', () => {
  const { sqlite } = setup();
  try {
    sqlite.exec('CREATE TABLE external_product_data (product_id TEXT REFERENCES products(id))');
    assert.throws(() => sqlite.exec(migration));
    assert.equal(sqlite.prepare("SELECT count(*) AS n FROM products WHERE id='prod-sub-annuel'").get().n, 1);
  } finally { sqlite.close(); }
});

test('rejects unauthorized writes, unsafe URLs and invalid product data', async () => {
  const { sqlite, db } = setup();
  try {
    sqlite.exec(migration);
    assert.equal((await api.onRequestPost({ request: request('products', 'POST', data, undefined, ''), env: { DB: db } })).status, 401);
    assert.equal((await api.onRequestPost({ request: request('products', 'POST', data, undefined, `sla_session=${'a'.repeat(64)}`, 'https://other.test'), env: { DB: db } })).status, 403);
    for (const invalid of [{ ...data, price: 0 }, { ...data, stock: -1 }, { ...data, stock: 1.5 }, { ...data, image: 'javascript:alert(1)' }]) {
      assert.equal((await api.onRequestPost({ request: request('products', 'POST', invalid), env: { DB: db } })).status, 400);
    }
    assert.equal((await api.onRequestPost({ request: request('partners', 'POST', { ...data, website: 'javascript:alert(1)' }), env: { DB: db } })).status, 400);
    const editorRequest = new Request('https://example.test/api/catalog/products?editor=true');
    assert.equal((await api.onRequestGet({ request: editorRequest, env: { DB: db } })).status, 401);
  } finally { sqlite.close(); }
});

test('uploads partner and product images through the protected R2 endpoint', async () => {
  const { sqlite, db } = setup();
  const keys = [];
  const bucket = {
    async put(key) { keys.push(key); },
    async delete(key) { keys.push(`deleted:${key}`); },
  };
  try {
    for (const folder of ['partners/logos', 'products/images']) {
      const form = new FormData();
      form.set('folder', folder);
      form.set('file', new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'test.png', { type: 'image/png' }));
      const req = new Request('https://example.test/api/upload', {
        method: 'POST', headers: { Origin: 'https://example.test', Cookie: `sla_session=${'a'.repeat(64)}` }, body: form,
      });
      const response = await upload.onRequestPost({ request: req, env: { DB: db, BUCKET: bucket } });
      assert.equal(response.status, 200);
      const result = await response.json();
      assert.ok(result.key.startsWith(`r2:${folder}/`));
      const deletion = new Request(`https://example.test/api/upload?key=${encodeURIComponent(result.key)}`, {
        method: 'DELETE', headers: { Origin: 'https://example.test', Cookie: `sla_session=${'a'.repeat(64)}` },
      });
      assert.equal((await upload.onRequestDelete({ request: deletion, env: { DB: db, BUCKET: bucket } })).status, 200);
      assert.ok(keys.includes(`deleted:${result.key.slice(3)}`));
    }
  } finally { sqlite.close(); }
});
