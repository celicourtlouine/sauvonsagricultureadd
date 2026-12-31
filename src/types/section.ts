export type BilingualText = { fr: string; en: string };

export type GalleryPhoto = {
  src: string;
  caption: BilingualText;
  credit: string;
};

export type SectionFilter = {
  key: string;
  label: BilingualText;
};

export type SectionArticle = {
  slug: string;
  filter: string;
  topic: BilingualText;
  title: BilingualText;
  excerpt: BilingualText;
  author: string;
  date: BilingualText;
  readTime: string;
  publishedAt?: string;
  updatedAt?: string;
  image: string;
  body: { fr: string[]; en: string[] };
  gallery: GalleryPhoto[];
};

export type SectionMostRead = {
  slug: string;
  title: BilingualText;
  readTime: string;
};

export type SectionFigure = {
  value: string;
  label: BilingualText;
  source: BilingualText;
};

export type SectionContent = {
  filters: SectionFilter[];
  featured: SectionArticle;
  articles: SectionArticle[];
  mostRead: SectionMostRead[];
  figure: SectionFigure;
};