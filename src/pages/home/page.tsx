import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import EditorPublishAction from '@/components/feature/EditorPublishAction';
import HeroLead from './components/HeroLead';
import SelectionRedaction from './components/SelectionRedaction';
import PhotoReport from './components/PhotoReport';
import ExplainersSection from './components/ExplainersSection';
import VideoSection from './components/VideoSection';
import OpinionsSection from './components/OpinionsSection';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';
import { useIsEditor } from '@/hooks/useIsEditor';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { selectHomeArticles } from './articles';

export default function Home() {
  const isEditor = useIsEditor();
  const recent = usePublishedArticles();
  const popular = usePublishedArticles(undefined, { sort: 'views', limit: 6 });
  const reports = usePublishedArticles('reportages');
  const explainers = usePublishedArticles('explicatifs');
  const opinions = usePublishedArticles('opinions');
  const feeds = [recent, popular, reports, explainers, opinions];
  const loading = feeds.some((feed) => feed.loading);
  const failed = feeds.some((feed) => feed.failed);
  const selected = selectHomeArticles({
    recent: loading ? [] : recent.articles,
    popular: loading ? [] : popular.articles,
    reports: loading ? [] : reports.articles,
    explainers: loading ? [] : explainers.articles,
    opinions: loading ? [] : opinions.articles,
  });
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLocale();
  const accountNotice = typeof location.state?.accountNotice === 'string' ? location.state.accountNotice : '';

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        {accountNotice && (
          <div role="alert" className="mx-4 mt-4 flex items-center justify-between gap-3 border-l-2 border-accent-600 bg-accent-50 px-4 py-3 text-sm text-accent-900 md:mx-8 xl:mx-[2.6cm]">
            <span>{accountNotice}</span>
            <button type="button" onClick={() => navigate('/', { replace: true, state: null })} aria-label={t('search.close')}>×</button>
          </div>
        )}
        <EditorPublishAction isEditor={isEditor} kind="article" />
        {failed ? (
          <>
            <div role="alert" className="flex flex-col items-center gap-4 py-14 text-center">
              <p className="text-sm text-foreground-600">{t('feed.error')}</p>
              <button
                type="button"
                onClick={() => feeds.filter((feed) => feed.failed).forEach((feed) => feed.reload())}
                className="border border-foreground-950/20 px-5 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.16em] text-foreground-700 hover:border-primary-600 hover:text-primary-700"
              >
                {t('feed.retry')}
              </button>
            </div>
            <EditorPublishAction isEditor={isEditor} kind="reportage" />
          </>
        ) : (
          <>
            <HeroLead articles={selected.lead ? [selected.lead] : []} loading={loading} isEditor={isEditor} />
            <SelectionRedaction articles={selected.selection} loading={loading} />
            <PhotoReport articles={selected.reports} loading={loading} hasFeatured={reports.articles.length > selected.reports.length} isEditor={isEditor} />
            <ExplainersSection articles={selected.explainers} loading={loading} hasFeatured={explainers.articles.length > selected.explainers.length} />
            <OpinionsSection articles={selected.opinions} loading={loading} hasFeatured={opinions.articles.length > selected.opinions.length} />
          </>
        )}
        <VideoSection />
      </main>
      <Footer />
    </div>
  );
}