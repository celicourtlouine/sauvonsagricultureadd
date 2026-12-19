import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { EDITOR_PATH } from '@/lib/editorRoute';
import type { SectionArticle } from '@/types/section';

interface Props {
  articles: SectionArticle[];
  loading: boolean;
}

export default function HeroLead({ articles, loading }: Props) {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const lead = articles[0];

  if (loading && !lead) {
    return (
      <section className="site-gutter px-4 md:px-8 py-6 md:py-8">
        <div className="w-full h-[340px] md:h-[600px] bg-background-100 animate-pulse" />
      </section>
    );
  }

  if (!lead) {
    return (
      <section className="site-gutter px-4 md:px-8 py-6 md:py-8">
        <div className="w-full h-[340px] md:h-[600px] flex items-center justify-center px-6 border border-dashed border-foreground-950/15 bg-background-100/50">
          <div className="text-center max-w-xl">
            <span className="mx-auto flex w-14 h-14 items-center justify-center rounded-full bg-background-50 border border-foreground-950/10 text-2xl text-primary-600">
              <i className="ri-article-line" />
            </span>
            <p className="mt-5 font-heading font-extrabold text-2xl md:text-4xl leading-tight">
              {isEditor ? t('feed.empty.lead') : t('feed.public.lead')}
            </p>
            <p className="mt-3 text-sm md:text-base leading-relaxed text-foreground-500">
              {isEditor ? t('feed.empty.leadHint') : t('feed.public.hint')}
            </p>
            {isEditor && (
              <Link
                to={EDITOR_PATH}
                className="mt-6 inline-flex items-center gap-2 whitespace-nowrap bg-primary-500 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.18em] text-background-50 hover:bg-primary-600 transition-colors cursor-pointer"
              >
                {t('feed.write')} <i className="ri-arrow-right-line" />
              </Link>
            )}
          </div>
        </div>
      </section>
    );
  }

  const title = tr(lead.title);

  return (
    <section className="site-gutter px-4 md:px-8 py-6 md:py-8">
      <article>
        <Link to={`/${lead.filter}/${lead.slug}`} className="group block cursor-pointer">
          <div className="relative w-full h-[360px] md:h-[600px] overflow-hidden">
            <img
              src={lead.image}
              alt={title}
              title={title}
              className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700"
            />

            {/* Voile uniforme : garantit un minimum de contraste même sur les photos très claires */}
            <div className="absolute inset-0 bg-foreground-950/25 dark:bg-background-50/25" />

            {/* Dégradé vertical dense en bas, là où se trouve le texte */}
            <div className="absolute inset-x-0 bottom-0 h-[85%] bg-gradient-to-t from-foreground-950/95 via-foreground-950/70 to-transparent dark:from-background-50/95 dark:via-background-50/70 dark:to-transparent" />

            {/* Dégradé latéral : protège le bloc de texte côté gauche */}
            <div className="absolute inset-y-0 left-0 w-full md:w-[75%] bg-gradient-to-r from-foreground-950/80 via-foreground-950/40 to-transparent dark:from-background-50/80 dark:via-background-50/40 dark:to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8">
              <div className="max-w-4xl border border-background-50/15 dark:border-background-950/15 bg-foreground-950/35 dark:bg-background-50/35 backdrop-blur-md p-5 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="w-8 md:w-10 h-[3px] bg-accent-500" />
                  <span className="inline-block bg-accent-500 text-foreground-950 font-label text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.22em] px-3 py-1.5">
                    {tr(lead.topic)}
                  </span>
                </div>
                <h1 className="hero-on-photo mt-4 font-heading font-extrabold text-3xl md:text-5xl xl:text-[3.2rem] leading-[1.08] text-background-50 dark:text-background-950">
                  {title}
                </h1>
                <p className="hero-on-photo hidden sm:block mt-4 md:mt-5 text-background-100 dark:text-background-900 text-base md:text-lg max-w-3xl leading-relaxed text-justify">
                  {tr(lead.excerpt)}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs md:text-sm text-background-200 dark:text-background-800 font-label">
                  <span className="hero-on-photo font-bold text-background-50 dark:text-background-950">{tr(lead.date)}</span>
                  <span className="w-1 h-1 bg-background-300/60 rounded-full" />
                  <span className="hero-on-photo flex items-center gap-1">
                    <i className="ri-time-line" />
                    {lead.readTime} {t('section.hero.readTime')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </article>
    </section>
  );
}