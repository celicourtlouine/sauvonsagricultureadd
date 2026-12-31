import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());
const { onRequestGet, onRequestPost } = await vite.ssrLoadModule('/functions/api/articles.ts');
const { onRequestDelete, onRequestPut } = await vite.ssrLoadModule('/functions/api/articles/[id].ts');
const { onRequestPost: recordView } = await vite.ssrLoadModule('/functions/api/articles/[slug]/view.ts');

async function fixture() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(readFileSync('schema_d1.sql', 'utf8'));
  db.exec(`
    INSERT INTO users (id, email) VALUES ('editor', 'editor@example.test');
    INSERT INTO editor_profiles (user_id, email, full_name, role, status)
      VALUES ('editor', 'editor@example.test', 'Editor', 'chef', 'approved');
    INSERT INTO articles (id, slug, section, title_fr, is_deleted)
      VALUES ('old', 'ancien-titre', 'opinions', 'Ancien titre', 1);
  `);
  const token = 'a'.repeat(64);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  db.prepare("INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, 'editor', '2999-01-01T00:00:00.000Z')").run(hash);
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
  const request = (slug) => new Request('https://example.test/api/articles', {
    method: 'POST',
    headers: {
      Origin: 'https://example.test',
      Cookie: `sla_session=${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      slug, section: 'explicatifs', title_fr: 'Ancien titre', excerpt_fr: 'Résumé',
      body_fr: 'Texte', author: 'Editor', read_time: '2 min', status: 'published', gallery: [],
    }),
  });
  return { db, env: { DB: binding }, request };
}

test('a deleted article reserves its slug but allows a different slug', async () => {
  const f = await fixture();
  try {
    const conflict = await onRequestPost({ request: f.request('ancien-titre'), env: f.env });
    assert.equal(conflict.status, 409);
    assert.deepEqual(await conflict.json(), { error: 'ARTICLE_SLUG_EXISTS' });

    const created = await onRequestPost({ request: f.request('ancien-titre-2'), env: f.env });
    assert.equal(created.status, 201);
    assert.equal((await created.json()).data.slug, 'ancien-titre-2');
    assert.equal(f.db.prepare("SELECT is_deleted FROM articles WHERE id = 'old'").get().is_deleted, 1);
  } finally {
    f.db.close();
  }
});

test('legacy chroniques are hidden publicly but remain available to editors', async () => {
  const f = await fixture();
  try {
    f.db.exec(`
      PRAGMA ignore_check_constraints = ON;
      INSERT INTO articles (id, slug, section, title_fr, status, author_id)
        VALUES ('legacy', 'ancienne-chronique', 'chroniques', 'Sujet commun', 'published', 'editor'),
               ('visible', 'opinion', 'opinions', 'Sujet commun', 'published', 'editor');
      PRAGMA ignore_check_constraints = OFF;
    `);
    for (const query of ['', '?search=Sujet', '?section=chroniques', '?slug=ancienne-chronique']) {
      const response = await onRequestGet({
        request: new Request(`https://example.test/api/articles${query}`),
        env: f.env,
      });
      assert.equal(response.status, 200);
      const slugs = (await response.json()).data.map((article) => article.slug);
      assert.equal(slugs.includes('ancienne-chronique'), false);
      if (query === '' || query === '?search=Sujet') assert.deepEqual(slugs, ['opinion']);
    }

    const editorResponse = await onRequestGet({
      request: new Request('https://example.test/api/articles?editor=true', {
        headers: { Cookie: `sla_session=${'a'.repeat(64)}` },
      }),
      env: f.env,
    });
    assert.equal(editorResponse.status, 200);
    assert.ok((await editorResponse.json()).data.some((article) => article.slug === 'ancienne-chronique'));
  } finally {
    f.db.close();
  }
});

test('views are counted only for visible published articles and determine the popularity ranking', async () => {
  const f = await fixture();
  try {
    f.db.exec(`
      INSERT INTO articles (id, slug, section, title_fr, status, view_count, published_at)
        VALUES ('popular', 'popular', 'opinions', 'Populaire', 'published', 9, '2025-01-01'),
               ('recent', 'recent', 'reportages', 'Récent', 'published', NULL, '2026-01-01'),
               ('draft', 'draft', 'opinions', 'Brouillon', 'draft', 50, NULL);
    `);
    const insert = f.db.prepare(
      "INSERT INTO articles (id, slug, section, title_fr, status, view_count, published_at) VALUES (?, ?, 'opinions', 'Nouveau', 'published', 0, '2026-12-01')",
    );
    for (let index = 0; index < 81; index += 1) insert.run(`new-${index}`, `new-${index}`);
    const request = (slug, origin = 'https://example.test') =>
      new Request(`https://example.test/api/articles/${slug}/view`, { method: 'POST', headers: { Origin: origin } });
    assert.equal((await recordView({ request: request('recent'), env: f.env })).status, 200);
    assert.equal((await recordView({ request: request('recent'), env: f.env })).status, 200);
    assert.equal((await recordView({ request: request('draft'), env: f.env })).status, 404);
    assert.equal((await recordView({ request: request('absent'), env: f.env })).status, 404);
    assert.equal((await recordView({ request: request('popular', 'https://other.example'), env: f.env })).status, 403);
    assert.equal(f.db.prepare("SELECT view_count FROM articles WHERE id = 'recent'").get().view_count, 2);

    const recentResponse = await onRequestGet({
      request: new Request('https://example.test/api/articles?limit=80'),
      env: f.env,
    });
    assert.equal((await recentResponse.json()).data.some((article) => article.slug === 'popular'), false);
    const response = await onRequestGet({
      request: new Request('https://example.test/api/articles?sort=views&limit=6'),
      env: f.env,
    });
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).data.map((article) => article.slug), ['popular', 'recent']);
  } finally {
    f.db.close();
  }
});

test('editing a published article preserves its original publication date', async () => {
  const f = await fixture();
  try {
    f.db.exec(`
      INSERT INTO articles (id, slug, section, title_fr, status, published_at, author_id)
        VALUES ('published', 'published', 'opinions', 'Publié', 'published', '2025-01-01T10:00:00.000Z', 'editor');
    `);
    for (const status of ['published', 'draft', 'published']) {
      const request = new Request('https://example.test/api/articles/published', {
        method: 'PUT',
        headers: {
          Origin: 'https://example.test',
          Cookie: `sla_session=${'a'.repeat(64)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slug: 'published', section: 'opinions', title_fr: 'Modifié', excerpt_fr: 'Résumé',
          body_fr: 'Texte', author: 'Editor', read_time: '2 min', status, gallery: [],
        }),
      });
      const response = await onRequestPut({ request, env: f.env });
      assert.equal(response.status, 200);
      const { data } = await response.json();
      assert.equal(data.published_at, '2025-01-01T10:00:00.000Z');
      assert.ok(data.updated_at > data.published_at);
    }
  } finally {
    f.db.close();
  }
});

test('the update date is shown in Haiti time only for articles changed after publication', async () => {
  const { articleTimestamps } = await vite.ssrLoadModule('/src/lib/articles.ts');
  assert.deepEqual(articleTimestamps('2020-12-27T20:28:00.000Z', '2020-12-28T01:04:00.000Z', 'fr'), {
    published: '27 décembre 2020 à 15 h 28',
    updated: '27 décembre 2020 à 20 h 04',
  });
  assert.equal(articleTimestamps('2020-12-27T20:28:00.000Z', '2020-12-27 20:28:00', 'fr').updated, '');
});

test('deleting an article removes its comments and frees its slug without affecting other articles', async () => {
  const f = await fixture();
  try {
    f.db.exec(`
      INSERT INTO articles (id, slug, section, title_fr, author_id)
        VALUES ('target', 'a-supprimer', 'opinions', 'À supprimer', 'editor'),
               ('other', 'autre', 'opinions', 'Autre', 'editor');
      INSERT INTO article_comments (id, article_id, author_name, author_email, content)
        VALUES ('c1', 'target', 'Auteur', 'author@example.test', 'Commentaire'),
               ('c3', 'other', 'Auteur', 'author@example.test', 'Autre commentaire');
      INSERT INTO article_comments (id, article_id, parent_comment_id, author_name, author_email, content)
        VALUES ('c2', 'target', 'c1', 'Auteur', 'author@example.test', 'Réponse');
    `);
    const request = new Request('https://example.test/api/articles/target', {
      method: 'DELETE',
      headers: { Origin: 'https://example.test', Cookie: `sla_session=${'a'.repeat(64)}` },
    });
    const response = await onRequestDelete({ request, env: f.env });
    assert.equal(response.status, 200);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM articles WHERE id = 'target'").get().count, 0);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM article_comments WHERE article_id = 'target'").get().count, 0);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM article_comments WHERE article_id = 'other'").get().count, 1);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM articles WHERE id = 'old' AND is_deleted = 1").get().count, 1);
    const created = await onRequestPost({ request: f.request('a-supprimer'), env: f.env });
    assert.equal(created.status, 201);
  } finally {
    f.db.close();
  }
});

test('an editor cannot delete another author’s article or delete from another origin', async () => {
  const f = await fixture();
  try {
    f.db.exec(`
      INSERT INTO users (id, email) VALUES ('other', 'other@example.test');
      UPDATE editor_profiles SET role = 'redacteur' WHERE user_id = 'editor';
      INSERT INTO articles (id, slug, section, title_fr, author_id)
        VALUES ('target', 'autre-auteur', 'opinions', 'Autre auteur', 'other');
    `);
    const request = (origin) => new Request('https://example.test/api/articles/target', {
      method: 'DELETE',
      headers: { Origin: origin, Cookie: `sla_session=${'a'.repeat(64)}` },
    });
    assert.equal((await onRequestDelete({ request: request('https://other.example'), env: f.env })).status, 403);
    assert.equal((await onRequestDelete({ request: request('https://example.test'), env: f.env })).status, 403);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM articles WHERE id = 'target'").get().count, 1);
    f.db.exec("UPDATE articles SET author_id = 'editor' WHERE id = 'target'");
    assert.equal((await onRequestDelete({ request: request('https://example.test'), env: f.env })).status, 200);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM articles WHERE id = 'target'").get().count, 0);

    const hiddenRequest = new Request('https://example.test/api/articles/old', {
      method: 'DELETE',
      headers: { Origin: 'https://example.test', Cookie: `sla_session=${'a'.repeat(64)}` },
    });
    assert.equal((await onRequestDelete({ request: hiddenRequest, env: f.env })).status, 404);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS count FROM articles WHERE id = 'old'").get().count, 1);
  } finally {
    f.db.close();
  }
});
