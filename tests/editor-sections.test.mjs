import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());
const { default: ArticleForm } = await vite.ssrLoadModule('/src/pages/redaction/components/ArticleForm.tsx');
const { default: ArticleList } = await vite.ssrLoadModule('/src/pages/redaction/components/ArticleList.tsx');

test('new articles offer the current article sections in menu order', () => {
  const html = renderToStaticMarkup(createElement(ArticleForm, {
    profile: null,
    onSaved() {},
    onCancel() {},
  }));
  const options = [...html.matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g)]
    .map(([, value, label]) => [value, label]);
  assert.deepEqual(options, [
    ['actualites', 'Actualités'],
    ['entretiens', 'Entretiens'],
    ['explicatifs', 'Explicatifs'],
    ['opinions', 'Opinions'],
    ['portraits', 'Portraits'],
    ['reportages', 'Reportages'],
  ]);
});

test('a new reportage keeps an editable section selector', () => {
  const html = renderToStaticMarkup(createElement(ArticleForm, {
    initialSection: 'reportages',
    profile: null,
    onSaved() {},
    onCancel() {},
  }));
  assert.match(html, /<select[^>]*name="section"/);
  assert.match(html, /<option value="reportages" selected="">Reportages<\/option>/);
  assert.match(html, /<option value="actualites">Actualités<\/option>/);
});

test('legacy published chroniques are marked hidden without a public link', () => {
  const html = renderToStaticMarkup(createElement(ArticleList, {
    mode: 'articles',
    articles: [
      { id: 'legacy', slug: 'ancienne', section: 'chroniques', title_fr: 'Ancienne chronique', status: 'published', author_id: 'editor', updated_at: '2026-01-01' },
      { id: 'opinion', slug: 'opinion', section: 'opinions', title_fr: 'Opinion', status: 'published', author_id: 'editor', updated_at: '2026-01-01' },
    ],
    loading: false,
    error: '',
    isChief: true,
    currentUserId: 'editor',
    onNew() {},
    onEdit() {},
    onDelete() {},
    onRefresh() {},
  }));
  assert.match(html, /Masqué du site/);
  assert.doesNotMatch(html, /href="\/chroniques\/ancienne"/);
  assert.match(html, /href="\/opinions\/opinion"/);
});
