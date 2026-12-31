import { useEffect, useState } from 'react';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import PartnerForm from '@/pages/partenaires/components/PartnerForm';
import { useLocale } from '@/hooks/useLocale';
import { catalogImageUrl, fetchPartners, type Partner } from '@/lib/catalog';

export default function PartnersPage() {
  const { t, lang } = useLocale();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchPartners().then((items) => {
      if (active) { setPartners(items); setStatus('ready'); }
    }).catch((error: unknown) => {
      console.error('Impossible de charger les partenaires.', error);
      if (active) setStatus('error');
    });
    return () => { active = false; };
  }, [attempt]);

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        <PageTitleBand label={t('partnersPage.title')} />
        <section id="liste-partenaires" className="site-gutter px-4 pb-12 pt-8 md:px-8 md:pb-16 md:pt-10">
          {status === 'loading' && <p role="status">{t('catalog.loadingPartners')}</p>}
          {status === 'error' && <div role="alert"><p>{t('catalog.partnersError')}</p><button type="button" className="mt-2 underline" onClick={() => { setStatus('loading'); setAttempt((value) => value + 1); }}>{t('catalog.retry')}</button></div>}
          {status === 'ready' && partners.length === 0 && <p>{t('catalog.noPartners')}</p>}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
            {partners.map((partner) => {
              const name = lang === 'en' ? partner.name_en || partner.name_fr : partner.name_fr;
              const description = lang === 'en' ? partner.description_en || partner.description_fr : partner.description_fr;
              const image = catalogImageUrl(partner.logo_url);
              return (
                <article key={partner.id} className="flex flex-col items-center gap-3 border border-background-200 bg-background-50 px-5 py-6 text-center">
                  {image && <img loading="lazy" decoding="async" src={image} alt={name} className="h-28 w-full object-contain" />}
                  <h2 className="font-heading text-lg font-bold">{name}</h2>
                  {description && <p className="whitespace-pre-wrap text-sm text-foreground-700">{description}</p>}
                  {partner.website && /^https?:\/\//i.test(partner.website) && <a href={partner.website} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-primary-700 underline">{t('catalog.visitPartner')}</a>}
                </article>
              );
            })}
          </div>
        </section>
        <section className="site-gutter border-t border-background-200 px-4 pb-14 pt-10 md:px-8 md:pb-20 md:pt-12">
          <div className="mx-auto w-full max-w-2xl">
            <div className="mb-6 flex items-center justify-center border-b-2 border-foreground-950 pb-3 md:mb-8">
              <h2 className="text-center font-heading text-xl font-extrabold tracking-tight text-foreground-950 md:text-2xl">{t('partnersPage.formKicker')}</h2>
            </div>
            <PartnerForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
