import type { SectionArticle } from '@/types/section';

type HomeFeeds = {
  recent: SectionArticle[];
  popular: SectionArticle[];
  reports: SectionArticle[];
  explainers: SectionArticle[];
  opinions: SectionArticle[];
};

export function selectHomeArticles(feeds: HomeFeeds) {
  const lead = feeds.recent[0];
  const selection = feeds.popular.filter((article) => article.slug !== lead?.slug).slice(0, 5);
  const featuredSlugs = new Set([lead?.slug, ...selection.map((article) => article.slug)]);
  const withoutFeatured = (articles: SectionArticle[]) =>
    articles.filter((article) => !featuredSlugs.has(article.slug));

  return {
    lead,
    selection,
    reports: withoutFeatured(feeds.reports),
    explainers: withoutFeatured(feeds.explainers),
    opinions: withoutFeatured(feeds.opinions),
  };
}
