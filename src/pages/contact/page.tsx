import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import ContactForm from '@/pages/contact/components/ContactForm';
import { useLocale } from '@/hooks/useLocale';

export default function ContactPage() {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <PageTitleBand label={t('contactPage.title')} />

        <section className="site-gutter px-4 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-full max-w-2xl">
            <ContactForm />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}