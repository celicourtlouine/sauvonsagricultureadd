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
const { selectHomeArticles } = await vite.ssrLoadModule('/src/pages/home/articles.ts');

const article = (slug) => ({ slug });

test('the lead and five most viewed articles appear only once, before section limits are applied', () => {
  const [lead, a, b, c, d, e, f, older] =
    ['lead', 'a', 'b', 'c', 'd', 'e', 'f', 'older'].map(article);
  const selected = selectHomeArticles({
    recent: [lead, a],
    popular: [lead, a, b, c, d, e, f],
    reports: [lead, a, older],
    explainers: [b, f],
    opinions: [c, d, e],
  });
  assert.equal(selected.lead.slug, 'lead');
  assert.deepEqual(selected.selection.map((item) => item.slug), ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(selected.reports.map((item) => item.slug), ['older']);
  assert.deepEqual(selected.explainers.map((item) => item.slug), ['f']);
  assert.deepEqual(selected.opinions, []);
});

test('a replaced lead can return to its section unless it is among the most viewed', () => {
  const previous = article('previous');
  const next = article('next');
  const feeds = {
    recent: [next, previous],
    popular: [],
    reports: [previous],
    explainers: [],
    opinions: [],
  };
  assert.deepEqual(selectHomeArticles(feeds).reports, [previous]);
  const selected = selectHomeArticles({ ...feeds, popular: [previous] });
  assert.deepEqual(selected.selection, [previous]);
  assert.deepEqual(selected.reports, []);
});
