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
const { default: PhotoReport } = await vite.ssrLoadModule('/src/pages/home/components/PhotoReport.tsx');
const { default: EditorPublishAction } = await vite.ssrLoadModule('/src/components/feature/EditorPublishAction.tsx');
const { EDITOR_PATH } = await vite.ssrLoadModule('/src/lib/editorRoute.ts');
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

test('editorial publication actions remain available with empty, loading or populated reports', () => {
  const article = {
    slug: 'reportage', filter: 'reportages', image: '/image.png', author: 'Auteur',
    title: { fr: 'Titre', en: 'Title' }, excerpt: { fr: 'Résumé', en: 'Summary' },
    date: { fr: 'Aujourd’hui', en: 'Today' }, readTime: '2 min',
  };
  for (const props of [
    { articles: [], loading: false, hasFeatured: false },
    { articles: [], loading: true, hasFeatured: false },
    { articles: [article], loading: false, hasFeatured: false },
  ]) {
    for (const isEditor of [false, true]) {
      const html = renderToStaticMarkup(
        createElement(I18nextProvider, { i18n },
          createElement(MemoryRouter, null, createElement(PhotoReport, { ...props, isEditor }))),
      );
      assert.equal(html.includes(`href="${EDITOR_PATH}?section=reportages"`), isEditor);
    }
  }
});

test('the home article publication action is reserved for approved editors', () => {
  for (const isEditor of [false, true]) {
    const html = renderToStaticMarkup(
      createElement(I18nextProvider, { i18n },
        createElement(MemoryRouter, null, createElement(EditorPublishAction, { isEditor, kind: 'article' }))),
    );
    assert.equal(html.includes(`href="${EDITOR_PATH}"`), isEditor);
  }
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
