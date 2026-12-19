import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useLocale } from '@/hooks/useLocale';

function ProductEmptyCard() {
  return (
    <article className="flex flex-col overflow-hidden border border-background-200 bg-background-50">
      <div
        aria-hidden="true"
        className="flex aspect-[16/9] w-full items-center justify-center border-b border-dashed border-foreground-950/12 bg-background-100"
      >
        <span className="flex h-6 w-6 items-center justify-center text-base text-foreground-950/15">
          <i className="ri-image-line" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <div aria-hidden="true" className="flex flex-wrap items-center gap-1.5">
          <span className="block h-2.5 w-16 rounded-sm bg-foreground-950/10" />
          <span className="block h-2.5 w-12 rounded-sm bg-foreground-950/10" />
        </div>
        <div aria-hidden="true" className="mt-2.5 h-4 w-3/4 rounded-sm bg-foreground-950/12" />
        <div aria-hidden="true" className="mt-3 space-y-2">
          <span className="block h-2 w-full rounded-sm bg-foreground-950/10" />
          <span className="block h-2 w-5/6 rounded-sm bg-foreground-950/10" />
        </div>
        <div aria-hidden="true" className="mt-3 space-y-2">
          <span className="block h-2 w-4/5 rounded-sm bg-foreground-950/10" />
          <span className="block h-2 w-2/3 rounded-sm bg-foreground-950/10" />
          <span className="block h-2 w-3/4 rounded-sm bg-foreground-950/10" />
        </div>
        <div aria-hidden="true" className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0 space-y-2">
            <span className="block h-5 w-20 rounded-sm bg-foreground-950/12" />
            <span className="block h-2 w-14 rounded-sm bg-foreground-950/10" />
          </div>
          <span className="h-8 w-24 rounded-full border border-dashed border-foreground-950/20" />
        </div>
      </div>
    </article>
  );
}

export default function ProductsPage() {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <PageTitleBand label={t('productsPage.title')} />

        <section className="site-gutter px-4 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div data-product-shop className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
            <ProductEmptyCard />
            <ProductEmptyCard />
            <ProductEmptyCard />
            <ProductEmptyCard />
            <ProductEmptyCard />
            <ProductEmptyCard />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}