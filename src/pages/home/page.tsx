import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import HeroLead from './components/HeroLead';
import SelectionRedaction from './components/SelectionRedaction';
import PhotoReport from './components/PhotoReport';
import ExplainersSection from './components/ExplainersSection';
import VideoSection from './components/VideoSection';
import OpinionsSection from './components/OpinionsSection';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';

export default function Home() {
  const { articles, loading } = usePublishedArticles();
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
        <HeroLead articles={articles} loading={loading} />
        <SelectionRedaction articles={articles} loading={loading} />
        <PhotoReport />
        <ExplainersSection />
        <OpinionsSection />
        <VideoSection />
      </main>
      <Footer />
    </div>
  );
}