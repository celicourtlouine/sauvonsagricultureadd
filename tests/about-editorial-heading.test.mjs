import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import i18next from 'i18next';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

const vite = await createServer({
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());
const { default: AboutPage } = await vite.ssrLoadModule('/src/pages/a-propos/page.tsx');

async function editorial(title) {
  const i18n = i18next.createInstance();
  await i18n.init({
    lng: 'fr',
    resources: { fr: { translation: {
      'aboutPage.storyKicker': 'Ce que nous faisons',
      'aboutPage.storyTitle': title,
      'aboutPage.story1': 'Texte conservé',
      'aboutPage.story2': 'Autre texte',
    } } },
  });
  const html = renderToStaticMarkup(
    createElement(I18nextProvider, { i18n }, createElement(MemoryRouter, null, createElement(AboutPage))),
  );
  return html.match(/<section id="ligne-editoriale"[\s\S]*?<\/section>/)[0];
}

test('removes the editorial banner while preserving the heading and text', async () => {
  const html = await editorial('Titre conservé');
  assert.doesNotMatch(html, /Ce que nous faisons|border-y/);
  assert.match(html, /<h3[^>]*>Titre conservé<\/h3>/);
  assert.match(html, /Texte conservé/);
});

test('does not render an empty banner when the editorial title is blank', async () => {
  const html = await editorial('');
  assert.doesNotMatch(html, /Ce que nous faisons|border-y|<h3/);
  assert.match(html, /Texte conservé/);
});
