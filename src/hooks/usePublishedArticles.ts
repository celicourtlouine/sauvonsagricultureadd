import { useCallback, useEffect, useState } from 'react';
import { fetchPublishedArticles, type ArticleSection } from '@/lib/articles';
import type { SectionArticle } from '@/types/section';

export interface PublishedFeed {
  articles: SectionArticle[];
  loading: boolean;
  failed: boolean;
  reload: () => void;
}

/**
 * Loads published articles (newest first) for the whole site or one section.
 * Never falls back to demo content: an empty feed simply stays empty.
 */
export function usePublishedArticles(
  section?: ArticleSection,
  options?: { sort?: 'views'; limit?: number },
): PublishedFeed {
  const { sort, limit } = options ?? {};
  const [articles, setArticles] = useState<SectionArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);

    const run = async () => {
      try {
        const rows = await fetchPublishedArticles(section, { sort, limit });
        if (!active) return;
        setArticles(rows);
      } catch (error) {
        if (!active) return;
        console.error('Échec de chargement des articles publiés.', error);
        setArticles([]);
        setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void run();

    return () => {
      active = false;
    };
  }, [section, sort, limit, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return { articles, loading, failed, reload };
}

export default usePublishedArticles;