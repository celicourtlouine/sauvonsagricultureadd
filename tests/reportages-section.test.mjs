import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import i18next from 'i18next';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { createServer } from 'vite';

const vite = await createServer({
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
after(() => vite.close());

const { default: ReportagesPage } = await vite.ssrLoadModule('/src/pages/reportages/page.tsx');
const { default: SectionPage } = await vite.ssrLoadModule('/src/pages/section/SectionPage.tsx');
const { default: Footer } = await vite.ssrLoadModule('/src/components/feature/Footer.tsx');
const { default: routes } = await vite.ssrLoadModule('/src/router/config.tsx');
const i18n = i18next.createInstance();
await i18n.init({
  lng: 'fr',
  resources: { fr: { translation: { 'section.photo.title': 'Reportages', 'nav.news': 'Actualités' } } },
});

function renderMain(element) {
  const html = renderToStaticMarkup(
    createElement(I18nextProvider, { i18n }, createElement(MemoryRouter, null, element)),
  );
  return html.match(/<main>[\s\S]*?<\/main>/)[0];
}

test('reportages uses the same section layout as the other article sections', () => {
  const reportages = renderMain(createElement(ReportagesPage));
  const news = renderMain(createElement(SectionPage, { titleKey: 'nav.news', basePath: '/actualites' }));

  assert.match(reportages, /<h1[^>]*>Reportages<\/h1>/);
  assert.equal(reportages.replace('>Reportages</h1>', '>Actualités</h1>'), news);
});

test('chroniques are absent from the footer and their old URLs no longer resolve to pages', () => {
  const footer = renderToStaticMarkup(
    createElement(I18nextProvider, { i18n }, createElement(MemoryRouter, null, createElement(Footer))),
  );
  assert.doesNotMatch(footer, /href="\/chroniques/);

  function Routes() {
    return useRoutes(routes);
  }
  for (const path of ['/chroniques', '/chroniques/lettres-de-felix', '/chroniques/ancien-article']) {
    const html = renderToStaticMarkup(
      createElement(I18nextProvider, { i18n },
        createElement(MemoryRouter, { initialEntries: [path] }, createElement(Routes))),
    );
    assert.match(html, /This page has not been generated/);
  }
});
