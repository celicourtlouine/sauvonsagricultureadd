import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import DonateDialog from '@/components/feature/DonateDialog';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useAboutTeam } from '@/hooks/useAboutTeam';
import { useLocale } from '@/hooks/useLocale';
import { aboutValues } from '@/mocks/about';
import { scheduleAboutRefresh } from '@/lib/aboutRefresh';
import {
  aboutContactFallback,
  DEFAULT_ABOUT_HERO,
  aboutImageUrl,
  fetchAboutContent,
  groupBlocks,
  type AboutContent,
  type AboutImageSection,
  type AboutSection,
  type AboutSectionKey,
  type AboutSnapshot,
} from '@/lib/about';

export default function AboutPage() {
  const { t, lang } = useLocale();
  const [content, setContent] = useState<AboutContent | null>(null);
  const [sections, setSections] = useState<AboutSection[]>([]);
  const [snapshot, setSnapshot] = useState<AboutSnapshot | null>(null);
  const [refreshError, setRefreshError] = useState(false);
  const [heroImage, setHeroImage] = useState('');
  const [storyImage, setStoryImage] = useState('');
  const [sectionImages, setSectionImages] = useState<Record<AboutImageSection, string>>({
    work: '', values: '', funding: '',
  });
  const [donateOpen, setDonateOpen] = useState(false);
  const { members: teamMembers } = useAboutTeam(snapshot);

  useEffect(() => {
    let active = true;
    let loading = false;
    let lastSnapshot = '';

    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const nextSnapshot = await fetchAboutContent();
        const serialized = JSON.stringify(nextSnapshot);
        if (!active) return;
        if (serialized === lastSnapshot) {
          setRefreshError(false);
          return;
        }
        const { page, blocks, sections: savedSections } = nextSnapshot;
        const grouped = groupBlocks(page, blocks);
        const images: Record<AboutImageSection, string> = { work: '', values: '', funding: '' };
        await Promise.all(savedSections.map(async (section) => {
          if (section.section === 'work' || section.section === 'values' || section.section === 'funding') {
            images[section.section] = await aboutImageUrl(section);
          }
        }));
        const [hero, story] = await Promise.all([
          page ? aboutImageUrl({ image_path: page.hero_path, image_url: page.hero_url }) : '',
          page ? aboutImageUrl({ image_path: page.story_image_path, image_url: page.story_image_url }) : '',
        ]);
        if (!active) return;
        lastSnapshot = serialized;
        setContent(grouped);
        setSections(savedSections);
        setSectionImages(images);
        setHeroImage(hero);
        setStoryImage(story);
        setSnapshot(nextSnapshot);
        setRefreshError(false);
      } catch (error) {
        console.error('Impossible de vérifier les mises à jour de la page À propos.', error);
        if (active) setRefreshError(true);
      } finally {
        loading = false;
      }
    };

    void load();
    const stopRefresh = scheduleAboutRefresh(() => void load());
    return () => {
      active = false;
      stopRefresh();
    };
  }, []);

  const view = useMemo(() => {
    const pick = (fr?: string | null, en?: string | null) =>
      lang === 'en' && en && en.trim() ? en : fr ?? '';
    const mock = (item: { fr: string; en: string }) => (lang === 'en' ? item.en : item.fr);
    const page = content?.page ?? null;
    const text = (section: AboutSectionKey, value: string, fallback: string) =>
      sections.some((item) => item.section === section && item.configured === 1) ? value : value || fallback;

    const dbValues = content?.values ?? [];
    const values = dbValues.length || sections.some((section) => section.section === 'values' && section.configured === 1)
      ? dbValues.map((item) => ({
          id: item.id,
          title: pick(item.title_fr, item.title_en),
          text: pick(item.text_fr, item.text_en),
        }))
      : aboutValues.map((item, position) => ({
          id: `value-${position}`,
          title: mock(item.title),
          text: mock(item.text),
        }));

    const dbMission = content?.mission ?? [];
    const mission = dbMission.length || sections.some((section) => section.section === 'work' && section.configured === 1)
      ? dbMission.map((item) => ({
          id: item.id,
          title: pick(item.title_fr, item.title_en),
          text: pick(item.text_fr, item.text_en),
        }))
      : [
          {
            id: 'mission-1',
            title: t('aboutPage.mission1Title'),
            text: t('aboutPage.mission1Text'),
          },
          {
            id: 'mission-2',
            title: t('aboutPage.mission2Title'),
            text: t('aboutPage.mission2Text'),
          },
          {
            id: 'mission-3',
            title: t('aboutPage.mission3Title'),
            text: t('aboutPage.mission3Text'),
          },
        ];

    const dbFunding = content?.funding ?? [];
    const funding = dbFunding.length || sections.some((section) => section.section === 'funding' && section.configured === 1)
      ? dbFunding.map((item) => ({
          id: item.id,
          share: Number(item.meta) || 0,
          name: pick(item.title_fr, item.title_en),
          text: pick(item.text_fr, item.text_en),
        }))
      : [
          {
            id: 'funding-1',
            share: 45,
            name: t('aboutPage.funding1Name'),
            text: t('aboutPage.funding1Text'),
          },
          {
            id: 'funding-2',
            share: 25,
            name: t('aboutPage.funding2Name'),
            text: t('aboutPage.funding2Text'),
          },
          {
            id: 'funding-3',
            share: 20,
            name: t('aboutPage.funding3Name'),
            text: t('aboutPage.funding3Text'),
          },
          {
            id: 'funding-4',
            share: 10,
            name: t('aboutPage.funding4Name'),
            text: t('aboutPage.funding4Text'),
          },
        ];

    const storyFromDb = page
      ? [
          pick(page.story1_fr, page.story1_en),
          pick(page.story2_fr, page.story2_en),
          pick(page.story3_fr, page.story3_en),
        ]
          .map((paragraph) => paragraph?.trim())
          .filter((paragraph): paragraph is string => Boolean(paragraph))
      : [];

    const paragraphs = storyFromDb.length || sections.some((section) => section.section === 'identity' && section.configured === 1)
      ? storyFromDb
      : [t('aboutPage.story1'), t('aboutPage.story2')];

    const dbStats = content?.stats ?? [];
    const stats = dbStats.map((item) => ({
      id: item.id,
      value: item.meta,
      label: pick(item.title_fr, item.title_en),
    }));

    return {
      kicker: pick(page?.kicker_fr, page?.kicker_en),
      title: text('identity', pick(page?.title_fr, page?.title_en), t('aboutPage.title')),
      lead: text('identity', pick(page?.lead_fr, page?.lead_en), t('aboutPage.lead')),
      heroCaption: t('aboutPage.heroCaption'),
      stats,
      story: {
        heading:
          text('identity', pick(page?.story_title_fr, page?.story_title_en), t('aboutPage.storyTitle')),
        paragraphs,
      },
      quote: {
        text: pick(page?.quote_fr, page?.quote_en),
        author: pick(page?.quote_author_fr, page?.quote_author_en),
      },
      mission: {
        heading:
          text('work', pick(page?.mission_title_fr, page?.mission_title_en), t('aboutPage.missionKicker')),
        intro: text('work', pick(page?.mission_intro_fr, page?.mission_intro_en), t('aboutPage.missionIntro')),
        pillars: mission,
      },
      values: {
        heading:
          text('values', pick(page?.values_kicker_fr, page?.values_kicker_en), t('aboutPage.values')),
        intro: pick(page?.values_intro_fr, page?.values_intro_en),
        items: values,
      },
      vision: {
        heading: text('work', pick(page?.cta_title_fr, page?.cta_title_en), t('aboutPage.vision')),
        paragraphs: text('work', pick(page?.cta_text_fr, page?.cta_text_en), t('aboutPage.visionIntro'))
          .split(/\n+/)
          .map((paragraph) => paragraph.trim())
          .filter((paragraph) => paragraph.length > 0),
      },
      funding: {
        heading: text('funding', pick(page?.funding_title_fr, page?.funding_title_en), t('aboutPage.funding')),
        intro: text('funding', pick(page?.funding_intro_fr, page?.funding_intro_en), t('aboutPage.fundingIntro')),
        note: text('funding', pick(page?.funding_note_fr, page?.funding_note_en), t('aboutPage.fundingNote')),
        sources: funding,
      },
      team: {
        heading: text('team', pick(page?.team_title_fr, page?.team_title_en), t('aboutPage.team')),
        intro: text('team', pick(page?.team_text_fr, page?.team_text_en), t('aboutPage.teamText')),
      },
      contact: {
        heading: pick(page?.contact_title_fr, page?.contact_title_en) || aboutContactFallback.title,
        address: pick(page?.contact_address_fr, page?.contact_address_en) || aboutContactFallback.address,
        phone: pick(page?.contact_phone_fr, page?.contact_phone_en) || aboutContactFallback.phone,
        email: pick(page?.contact_email_fr, page?.contact_email_en) || aboutContactFallback.email,
        hours: pick(page?.contact_hours_fr, page?.contact_hours_en) || aboutContactFallback.hours,
      },
    };
  }, [content, lang, t, sections]);

  const visible = (key: AboutSectionKey) => sections.find((section) => section.section === key)?.visible !== 0;
  const hasHeroImage = Boolean(heroImage || (
    content?.page?.hero_url !== '' &&
    !sections.some((section) => section.section === 'identity' && section.configured === 1)
  ));
  const identityHeading = view.kicker.trim() || t('aboutPage.kicker');
  const showIdentityTitle = Boolean(view.title.trim()) &&
    view.title.trim().toLocaleLowerCase(lang) !== identityHeading.trim().toLocaleLowerCase(lang);

  const contactItems = [
    {
      key: 'address',
      icon: 'ri-map-pin-line',
      label: t('aboutPage.contactAddress'),
      value: view.contact.address,
    },
    {
      key: 'phone',
      icon: 'ri-phone-line',
      label: t('aboutPage.contactPhone'),
      value: view.contact.phone,
      href: view.contact.phone ? `tel:${view.contact.phone.replace(/[^+\d]/g, '')}` : '',
    },
    {
      key: 'email',
      icon: 'ri-mail-line',
      label: t('aboutPage.contactEmail'),
      value: view.contact.email,
      href:
        view.contact.email && view.contact.email.includes('@')
          ? `mailto:${view.contact.email.trim()}`
          : '',
    },
    {
      key: 'hours',
      icon: 'ri-time-line',
      label: t('aboutPage.contactHours'),
      value: view.contact.hours,
    },
  ].filter((item) => item.value.trim().length > 0);

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <div className="pt-6 md:pt-8">
          <PageTitleBand label={t('nav.about')} />
        </div>

        <div className="site-gutter w-full px-4 pb-16 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-full max-w-4xl">
            {refreshError && (
              <p role="alert" className="mb-6 border-l-2 border-accent-600 px-3 py-2 text-sm text-accent-800">
                {t('aboutPage.refreshError')}
              </p>
            )}
            {(!refreshError || snapshot) && <article className="min-w-0">
              {visible('identity') && <>
              <header>
                <h2 className="text-left font-heading text-2xl font-bold leading-[1.2] tracking-[-0.01em] text-foreground-950 md:text-[2rem]">
                  {identityHeading}
                </h2>
                {showIdentityTitle && (
                  <h3 className="mt-4 text-left font-heading text-xl font-bold leading-snug text-foreground-950 md:text-2xl">
                    {view.title}
                  </h3>
                )}
                {view.lead && (
                  <p className="mt-4 text-justify text-[15px] leading-[1.8] text-foreground-700 md:text-base">
                    {view.lead}
                  </p>
                )}
              </header>

              {view.stats.length > 0 && (
                <section className="mt-8 bg-foreground-950 px-5 py-6 text-background-50 md:px-7 md:py-7">
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
                    {view.stats.map((stat) => (
                      <div key={stat.id} className="min-w-0">
                        <dt className="font-heading text-2xl font-extrabold leading-none md:text-3xl">
                          {stat.value}
                        </dt>
                        <dd className="mt-1.5 text-[12px] leading-snug text-background-200">
                          {stat.label}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              </>}

              {visible('identity') && <>
              {(view.story.heading || view.story.paragraphs.length > 0 || view.quote.text) && (
              <section id="ligne-editoriale" className="mt-12 scroll-mt-24 md:mt-16">
                {view.story.heading && (
                  <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                    {view.story.heading}
                  </h3>
                )}
                <div className={view.story.heading ? 'mt-4 space-y-5' : 'space-y-5'}>
                  {view.story.paragraphs.map((paragraph, position) => (
                    <p
                      key={`story-${position}`}
                      className="text-justify text-[15px] leading-[1.9] text-foreground-800"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {view.quote.text && (
                  <blockquote className="mt-7 border-l-2 border-accent-500 pl-4">
                    <p className="font-heading text-base italic leading-relaxed text-foreground-900 md:text-lg">
                      {view.quote.text}
                    </p>
                    {view.quote.author && (
                      <cite className="mt-2 block font-label text-[9px] font-extrabold uppercase not-italic tracking-[0.18em] text-foreground-500">
                        {view.quote.author}
                      </cite>
                    )}
                  </blockquote>
                )}
              </section>
              )}

              {hasHeroImage && <figure className="mt-[0.5lh] text-[15px] leading-[1.9]">
                <div className="aspect-[16/9] w-full overflow-hidden bg-background-200">
                  <img
                    src={heroImage || DEFAULT_ABOUT_HERO}
                    alt={view.heroCaption}
                    title={view.heroCaption}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <figcaption className="mt-2 font-label text-[10px] uppercase leading-normal tracking-[0.14em] text-foreground-500">
                  {view.heroCaption}
                </figcaption>
              </figure>}

              {storyImage && (
                <figure className={hasHeroImage ? 'mt-9' : 'mt-[0.5lh] text-[15px] leading-[1.9]'}>
                  <div className="aspect-[16/9] w-full overflow-hidden bg-background-200">
                    <img
                      src={storyImage}
                      alt={view.story.heading}
                      title={view.story.heading}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </figure>
              )}
              </>}

              {visible('work') && <>
              <section id="notre-travail" className="mt-10 scroll-mt-24 md:mt-12">
                <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                  {view.mission.heading}
                </h3>
                {view.mission.intro && (
                  <p className="mt-4 text-[15px] leading-[1.9] text-foreground-800">
                    {view.mission.intro}
                  </p>
                )}
                {view.mission.pillars.length > 0 && <ul className="mt-5 list-disc space-y-3 pl-5 text-[15px] leading-[1.8] text-foreground-800">
                  {view.mission.pillars.map((pillar) => (
                    <li key={pillar.id} className="pl-1">
                      <strong className="font-semibold text-foreground-950">{pillar.title}</strong>
                      {pillar.text ? <> — {pillar.text}</> : null}
                    </li>
                  ))}
                </ul>}
              </section>

              {(view.vision.heading || view.vision.paragraphs.length > 0) && (
              <section id="notre-vision" className="mt-10 scroll-mt-24 md:mt-12">
                <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                  {view.vision.heading}
                </h3>
                {view.vision.paragraphs.length > 0 && <div className="mt-4 space-y-5">
                  {view.vision.paragraphs.map((paragraph, position) => (
                    <p
                      key={`vision-${position}`}
                      className="text-[15px] leading-[1.9] text-foreground-800"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>}
              </section>
              )}
              {sectionImages.work && (
                <img loading="lazy" decoding="async" src={sectionImages.work} alt={view.mission.heading} className="mt-[0.5lh] w-full object-cover text-[15px] leading-[1.9]" />
              )}
              </>}

              {visible('values') && (
              <section id="nos-valeurs" className="mt-10 scroll-mt-24 md:mt-12">
                <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                  {view.values.heading}
                </h3>
                {view.values.intro && (
                  <p className="mt-4 text-[15px] leading-[1.9] text-foreground-800">
                    {view.values.intro}
                  </p>
                )}
                {view.values.items.length > 0 && <div className="mt-4 space-y-5">
                  {view.values.items.map((value) => (
                    <p key={value.id} className="text-[15px] leading-[1.9] text-foreground-800">
                      <strong className="font-semibold text-foreground-950">{value.title}.</strong>{' '}
                      {value.text}
                    </p>
                  ))}
                </div>}
                {sectionImages.values && (
                  <img loading="lazy" decoding="async" src={sectionImages.values} alt={view.values.heading} className="mt-[0.5lh] w-full object-cover text-[15px] leading-[1.9]" />
                )}
              </section>
              )}

              {visible('funding') && (
              <section id="financement" className="mt-10 scroll-mt-24 md:mt-12">
                <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                  {view.funding.heading}
                </h3>
                {view.funding.intro && (
                  <p className="mt-4 text-[15px] leading-[1.9] text-foreground-800">
                    {view.funding.intro}
                  </p>
                )}
                {view.funding.sources.length > 0 && <ul className="mt-5 list-disc space-y-3 pl-5 text-[15px] leading-[1.8] text-foreground-800">
                  {view.funding.sources.map((source) => (
                    <li key={source.id} className="pl-1">
                      <strong className="font-semibold text-foreground-950">
                        {source.name}
                        {source.share > 0 ? ` (${source.share} %)` : ''}
                      </strong>
                      {source.text ? <> — {source.text}</> : null}
                    </li>
                  ))}
                </ul>}
                {view.funding.note && (
                  <p className="mt-5 text-[15px] leading-[1.9] text-foreground-800">
                    {view.funding.note}
                  </p>
                )}
                {sectionImages.funding && (
                  <img loading="lazy" decoding="async" src={sectionImages.funding} alt={view.funding.heading} className="mt-[0.5lh] w-full object-cover text-[15px] leading-[1.9]" />
                )}

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setDonateOpen(true)}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-6 py-3 font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition-colors hover:bg-accent-400"
                  >
                    <span className="flex h-4 w-4 items-center justify-center">
                      <i className="ri-hand-heart-line" aria-hidden="true" />
                    </span>
                    {t('footer.donate.cta')}
                  </button>
                </div>
              </section>
              )}

              {visible('team') && (
              <section id="equipe" className="mt-10 scroll-mt-24 md:mt-12">
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                  <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                    {view.team.heading}
                  </h3>
                  <Link
                    to="/equipe"
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap pb-0.5 font-label text-xs font-bold uppercase tracking-widest text-primary-600 transition-colors hover:text-primary-800"
                  >
                    {t('aboutPage.teamSeeAll')}
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>
                {view.team.intro && (
                  <p className="mt-4 text-[15px] leading-[1.9] text-foreground-800">
                    {view.team.intro}
                  </p>
                )}

                <ul className="mt-7 flex flex-wrap items-start justify-center gap-x-6 gap-y-8 sm:gap-x-10">
                  {teamMembers.map((member) => (
                    <li key={member.id} className="w-24 shrink-0 text-center sm:w-32">
                      <div className="mx-auto h-20 w-20 overflow-hidden rounded-full bg-accent-100 ring-1 ring-foreground-950/10 sm:h-28 sm:w-28">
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
                          <span className="flex h-full w-full items-center justify-center text-xl text-foreground-400">
                            <i className="ri-user-line" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <p className="mt-3 font-heading text-[13px] font-bold leading-snug text-foreground-950 sm:text-[14px]">
                        {member.name}
                      </p>
                      {member.role && (
                        <p className="mt-1 text-[11px] leading-snug text-foreground-600 sm:text-[12px]">
                          {member.role}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
              )}

              <section id="nous-contacter" className="mt-10 scroll-mt-24 md:mt-12">
                <h3 className="font-heading text-xl font-bold leading-snug tracking-[-0.01em] text-foreground-950 md:text-2xl">
                  {view.contact.heading}
                </h3>

                <ul className="mt-7 flex flex-wrap items-start justify-center gap-x-8 gap-y-8 sm:gap-x-12">
                  {contactItems.map((item) => (
                    <li key={item.key} className="w-40 shrink-0 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-100 text-accent-800 ring-1 ring-foreground-950/10 sm:h-16 sm:w-16">
                        <i className={`${item.icon} text-xl sm:text-2xl`} aria-hidden="true" />
                      </span>
                      <p className="mt-3 font-label text-[9px] font-extrabold uppercase tracking-[0.18em] text-foreground-500">
                        {item.label}
                      </p>
                      <p className="mt-1.5 whitespace-pre-line break-words text-[14px] leading-relaxed text-foreground-900">
                        {'href' in item && item.href ? (
                          <a
                            href={item.href}
                            className="underline decoration-accent-500 decoration-2 underline-offset-4 transition-colors hover:text-accent-800"
                          >
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </article>}
          </div>
        </div>
      </main>

      <DonateDialog open={donateOpen} onClose={() => setDonateOpen(false)} />

      <Footer />
    </div>
  );
}