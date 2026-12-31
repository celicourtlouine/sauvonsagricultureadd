import { Link } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useAboutTeam } from '@/hooks/useAboutTeam';
import { useLocale } from '@/hooks/useLocale';

export default function TeamPage() {
  const { t } = useLocale();
  const { members, loading } = useAboutTeam();

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <div className="pt-6 md:pt-8">
          <PageTitleBand label={t('teamPage.title')} />
        </div>

        <div className="site-gutter w-full px-4 pb-16 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-full max-w-5xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <p className="max-w-2xl text-[15px] leading-[1.8] text-foreground-700 md:text-base">
                {t('teamPage.lead')}
              </p>
              <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
                <Link
                  to="/a-propos"
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600 transition-colors hover:text-accent-800"
                >
                  <i className="ri-arrow-left-line text-[13px]" aria-hidden="true" />
                  {t('teamPage.back')}
                </Link>
              </div>
            </div>

            {loading ? (
              <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
                {[0, 1, 2, 3].map((item) => (
                  <li key={`team-skeleton-${item}`} className="flex flex-col items-center text-center">
                    <span className="h-32 w-32 rounded-full bg-background-200 md:h-40 md:w-40" />
                    <span className="mt-4 block h-3 w-24 bg-background-200" />
                    <span className="mt-2 block h-3 w-16 bg-background-200" />
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
                {members.map((member) => (
                  <li key={member.id} className="flex min-w-0 flex-col items-center text-center">
                    <div className="h-32 w-32 overflow-hidden rounded-full bg-accent-100 ring-1 ring-foreground-950/10 md:h-40 md:w-40">
                      {member.image ? (
                        <img
                          src={member.image}
                          alt={member.name}
                          title={member.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain object-center"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-2xl text-foreground-400">
                          <i className="ri-user-line" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <p className="mt-4 font-heading text-[15px] font-bold leading-snug text-foreground-950">
                      {member.name}
                    </p>
                    {member.role && (
                      <p className="mt-1 font-label text-[9.5px] uppercase tracking-[0.14em] text-accent-700">
                        {member.role}
                      </p>
                    )}
                    {member.bio && (
                      <p className="mt-2.5 max-w-[22rem] text-[12.5px] leading-relaxed text-foreground-600">
                        {member.bio}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}