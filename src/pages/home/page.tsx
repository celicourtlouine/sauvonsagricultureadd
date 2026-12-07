import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import HeroLead from './components/HeroLead';
import SelectionRedaction from './components/SelectionRedaction';
import Chroniques from './components/Chroniques';
import PhotoReport from './components/PhotoReport';
import VideoSection from './components/VideoSection';
import OpinionsSection from './components/OpinionsSection';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';

export default function Home() {
  const { articles, loading } = usePublishedArticles();

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        <HeroLead articles={articles} loading={loading} />
        <SelectionRedaction articles={articles} loading={loading} />
        <PhotoReport />
        <OpinionsSection />
        <Chroniques />
        <VideoSection />
      </main>
      <Footer />
    </div>
  );
}