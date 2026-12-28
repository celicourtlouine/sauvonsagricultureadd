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

async function renderAbout(title, identityTitle = 'Titre complémentaire') {
  const i18n = i18next.createInstance();
  await i18n.init({
    lng: 'fr',
    resources: { fr: { translation: {
      'aboutPage.storyKicker': 'Ce que nous faisons',
      'aboutPage.storyTitle': title,
      'aboutPage.story1': 'Texte conservé',
      'aboutPage.story2': 'Autre texte',
      'nav.about': 'À propos',
      'aboutPage.kicker': 'Qui sommes-nous ?',
      'aboutPage.title': identityTitle,
      'aboutPage.lead': 'Introduction',
    } } },
  });
  const html = renderToStaticMarkup(
    createElement(I18nextProvider, { i18n }, createElement(MemoryRouter, null, createElement(AboutPage))),
  );
  return html;
}

async function editorial(title) {
  const html = await renderAbout(title);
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

test('displays À propos as the page title and the identity title once', async () => {
  const html = await renderAbout('', 'Qui sommes-nous ?');
  assert.match(html, /<h1[^>]*>À propos<\/h1>/);
  assert.match(html, /<h2[^>]*>Qui sommes-nous \?<\/h2>/);
  assert.equal((html.match(/>Qui sommes-nous \?<\/h[23]>/g) ?? []).length, 1);
  assert.match(html, /<p class="[^"]*text-justify[^"]*">Introduction<\/p>/);
  assert.match(html, /<p class="[^"]*text-justify[^"]*">Texte conservé<\/p>/);
});
