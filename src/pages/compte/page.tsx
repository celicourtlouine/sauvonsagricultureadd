import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import ReaderAuthCard from '@/pages/compte/components/ReaderAuthCard';

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main className="min-h-[calc(100vh-420px)]">
        <section className="site-gutter px-4 md:px-8 py-10 md:py-16">
          <div className="mx-auto w-full max-w-lg">
            <ReaderAuthCard />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}