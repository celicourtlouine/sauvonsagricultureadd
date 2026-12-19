import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import PartnerForm from '@/pages/partenaires/components/PartnerForm';
import { useLocale } from '@/hooks/useLocale';

function PartnerEmptyCard() {
  return (
    <article className="flex aspect-[4/3] flex-col items-center justify-center gap-3 border border-background-200 bg-background-50 px-5 py-6">
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center border border-dashed border-foreground-950/12 bg-background-100 text-xl text-foreground-950/15"
      >
        <i className="ri-building-2-line" />
      </span>
      <div aria-hidden="true" className="flex w-full flex-col items-center gap-2">
        <span className="block h-3 w-28 rounded-sm bg-foreground-950/12" />
        <span className="block h-2 w-16 rounded-sm bg-foreground-950/10" />
      </div>
    </article>
  );
}

export default function PartnersPage() {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <PageTitleBand label={t('partnersPage.title')} />

        <section className="site-gutter px-4 pb-12 pt-8 md:px-8 md:pb-16 md:pt-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
            <PartnerEmptyCard />
            <PartnerEmptyCard />
            <PartnerEmptyCard />
            <PartnerEmptyCard />
            <PartnerEmptyCard />
            <PartnerEmptyCard />
          </div>
        </section>

        <section className="site-gutter border-t border-background-200 px-4 pb-14 pt-10 md:px-8 md:pb-20 md:pt-12">
          <div className="mx-auto w-full max-w-2xl">
            <div className="mb-6 flex items-center justify-center border-b-2 border-foreground-950 pb-3 md:mb-8">
              <h2 className="text-center font-heading text-xl font-extrabold tracking-tight text-foreground-950 md:text-2xl">
                {t('partnersPage.formKicker')}
              </h2>
            </div>

            <PartnerForm />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}