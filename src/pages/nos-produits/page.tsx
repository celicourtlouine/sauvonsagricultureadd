import { useEffect, useState } from 'react';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useLocale } from '@/hooks/useLocale';
import { catalogImageUrl, fetchProducts, type Product } from '@/lib/catalog';

export default function ProductsPage() {
  const { t, lang } = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchProducts().then((items) => {
      if (active) { setProducts(items); setStatus('ready'); }
    }).catch((error: unknown) => {
      console.error('Impossible de charger les produits.', error);
      if (active) setStatus('error');
    });
    return () => { active = false; };
  }, [attempt]);

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        <PageTitleBand label={t('productsPage.title')} />
        <section className="site-gutter px-4 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
          <p className="mb-5 text-sm text-foreground-700">{t('catalog.checkoutUnavailable')}</p>
          {status === 'loading' && <p role="status">{t('catalog.loadingProducts')}</p>}
          {status === 'error' && <div role="alert"><p>{t('catalog.productsError')}</p><button type="button" className="mt-2 underline" onClick={() => { setStatus('loading'); setAttempt((value) => value + 1); }}>{t('catalog.retry')}</button></div>}
          {status === 'ready' && products.length === 0 && <p>{t('catalog.noProducts')}</p>}
          <div data-product-shop className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
            {products.map((product) => {
              const name = lang === 'en' ? product.name_en || product.name_fr : product.name_fr;
              const description = lang === 'en' ? product.description_en || product.description_fr : product.description_fr;
              const image = catalogImageUrl(product.featured_image);
              const available = product.stock_quantity === null ? null : Math.max(0, product.stock_quantity - (product.stock_reserved ?? 0));
              return (
                <article key={product.id} className="flex flex-col overflow-hidden border border-background-200 bg-background-50">
                  {image && <img loading="lazy" decoding="async" src={image} alt={name} className="aspect-[16/9] w-full object-cover" />}
                  <div className="flex flex-1 flex-col p-4 md:p-5">
                    <h2 className="font-heading text-lg font-bold">{name}</h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-foreground-700">{description}</p>
                    <p className="mt-4 font-bold">{new Intl.NumberFormat(lang === 'fr' ? 'fr-HT' : 'en-US', { style: 'currency', currency: 'HTG' }).format(product.price_htg)}</p>
                    {available !== null && <p className="mt-1 text-sm text-foreground-600">{available > 0 ? t('catalog.inStock') : t('catalog.outOfStock')}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
