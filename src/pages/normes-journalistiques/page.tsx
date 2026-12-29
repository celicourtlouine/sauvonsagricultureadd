import { useEffect, useState } from 'react';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useLocale } from '@/hooks/useLocale';
import { fetchStandards, type StandardsSection } from '@/lib/editorialStandards';
import { ArticleBody } from '@/lib/richText';

export default function EditorialStandardsPage() {
  const { t, lang } = useLocale();
  const [sections, setSections] = useState<StandardsSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchStandards()
      .then((items) => { if (active) setSections(items); })
      .catch((caught: unknown) => {
        console.error('Impossible de charger les normes journalistiques.', caught);
        if (active) setError(true);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        <div className="pt-6 md:pt-8">
          <PageTitleBand label={t('footer.editorialStandards')} />
        </div>
        <div className="site-gutter px-4 pb-16 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div className="mx-auto max-w-4xl">
            {loading ? (
              <p role="status">{t('standards.loading')}</p>
            ) : error ? (
              <p role="alert" className="text-accent-700">{t('standards.error')}</p>
            ) : sections.length === 0 ? (
              <p className="text-foreground-600">{t('standards.empty')}</p>
            ) : (
              <div className="border-t border-foreground-950/30">
                {sections.map((section) => {
                  const title = lang === 'en' && section.title_en.trim() ? section.title_en : section.title_fr;
                  const body = lang === 'en' && section.body_en.trim() ? section.body_en : section.body_fr;
                  return (
                    <details key={section.id} className="group border-b border-foreground-950/30">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-heading font-bold text-foreground-950 [&::-webkit-details-marker]:hidden">
                        {title}
                        <i className="ri-arrow-down-s-line text-xl transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <ArticleBody blocks={body.split(/\n\s*\n/)} lang={lang} dropCap={false}
                        className="space-y-4 pb-5 text-[15px] leading-relaxed text-foreground-800" />
                    </details>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
