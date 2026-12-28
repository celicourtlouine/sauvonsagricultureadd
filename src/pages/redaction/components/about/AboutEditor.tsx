import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  aboutImageUrl,
  DEFAULT_ABOUT_HERO,
  aboutPageSupportsContact,
  emptyAboutPage,
  fetchAboutContent,
  groupBlocks,
  newBlock,
  removeAboutSectionImage,
  saveAboutSection,
  toBlockDraft,
  type AboutBlockDraft,
  type AboutBlockKind,
  type AboutImageSection,
  type AboutPageDraft,
  type AboutSection,
  type AboutSectionImage,
  type AboutSectionKey,
} from '@/lib/about';
import {
  AboutImageField,
  AboutInput,
  aboutLabelClass,
} from '@/pages/redaction/components/about/AboutFields';
import AboutBlockCard from '@/pages/redaction/components/about/AboutBlockCard';
import fr from '@/i18n/local/fr/common';
import en from '@/i18n/local/en/common';
import { aboutTeam, aboutValues } from '@/mocks/about';

interface FieldDef {
  base: string;
  label: string;
  enLabel: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}

interface GroupDef {
  key: string;
  label?: string;
  hint?: string;
  fields?: FieldDef[];
  kind?: AboutBlockKind;
  addLabel?: string;
}

interface SectionDef {
  key: string;
  title: string;
  hint: string;
  groups: GroupDef[];
}

const SECTIONS: SectionDef[] = [
  {
    key: 'identity',
    title: '1 · Qui sommes-nous (en tête)',
    hint: 'Présentez le média, son histoire et ses photos.',
    groups: [
      {
        key: 'identity-fields',
        fields: [
          { base: 'kicker', label: 'Titre de la section', enLabel: 'Section heading', placeholder: 'Qui sommes-nous ?' },
          {
            base: 'title',
            label: 'Titre complémentaire',
            enLabel: 'Additional heading',
            placeholder: 'Sauver l’agriculture, raconter celles et ceux qui la font',
          },
          {
            base: 'lead',
            label: 'Chapeau d’introduction',
            enLabel: 'Lead paragraph',
            placeholder: 'Deux ou trois phrases qui présentent le journal.',
            multiline: true,
            rows: 5,
          },
        ],
      },
      {
        key: 'identity-stats',
        label: 'Chiffres affichés sous l’en-tête',
        hint: 'Le bandeau sombre : une valeur courte et une légende par chiffre. Sans chiffre, le bandeau disparaît.',
        kind: 'stat',
        addLabel: 'Ajouter un chiffre',
      },
    ],
  },
  {
    key: 'work',
    title: '2 · Notre travail',
    hint: 'Présentez vos activités, vos engagements et votre vision.',
    groups: [
      {
        key: 'work-fields',
        fields: [
          {
            base: 'mission_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Ce que nous faisons',
          },
          {
            base: 'mission_intro',
            label: 'Texte d’introduction',
            enLabel: 'Intro paragraph',
            placeholder: 'Deux ou trois phrases sur le travail de la rédaction.',
            multiline: true,
            rows: 5,
          },
        ],
      },
      {
        key: 'work-blocks',
        label: 'Les engagements',
        hint: 'Chaque ligne de la liste : une icône, un intitulé et un texte de détail.',
        kind: 'mission',
        addLabel: 'Ajouter un engagement',
      },
    ],
  },
  {
    key: 'editorial',
    title: '3 · Notre ligne éditoriale',
    hint: 'Le texte qui explique la ligne du journal, puis la citation qui l’accompagne.',
    groups: [
      {
        key: 'editorial-fields',
        fields: [
          {
            base: 'story_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Ce que nous racontons, et comment',
          },
          {
            base: 'quote',
            label: 'Citation mise en avant (facultatif)',
            enLabel: 'Highlighted quote',
            placeholder: 'Tout changement commence par un changement de perception.',
            multiline: true,
            rows: 4,
          },
          {
            base: 'quote_author',
            label: 'Signature de la citation',
            enLabel: 'Quote attribution',
            placeholder: 'La rédaction',
          },
        ],
      },
    ],
  },
  {
    key: 'values',
    title: '4 · Nos valeurs',
    hint: 'Le titre et l’introduction de la section, puis les valeurs affichées les unes sous les autres.',
    groups: [
      {
        key: 'values-fields',
        fields: [
          {
            base: 'values_kicker',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Nos valeurs',
          },
          {
            base: 'values_intro',
            label: 'Texte d’introduction',
            enLabel: 'Intro paragraph',
            placeholder: 'Deux ou trois phrases pour présenter la charte de la rédaction.',
            multiline: true,
            rows: 5,
          },
        ],
      },
      {
        key: 'values-blocks',
        label: 'Les valeurs',
        hint: 'Chaque valeur : une icône, un intitulé et un texte.',
        kind: 'value',
        addLabel: 'Ajouter une valeur',
      },
    ],
  },
  {
    key: 'vision',
    title: '5 · Notre vision',
    hint: 'Le titre et le texte de la section « Notre vision ». Un paragraphe par ligne vide.',
    groups: [
      {
        key: 'vision-fields',
        fields: [
          {
            base: 'cta_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Notre vision',
          },
          {
            base: 'cta_text',
            label: 'Texte de la vision',
            enLabel: 'Vision text',
            placeholder: 'Ce que nous voulons changer dans le regard porté sur l’agriculture haïtienne.',
            multiline: true,
            rows: 8,
          },
        ],
      },
    ],
  },
  {
    key: 'funding',
    title: '6 · Notre modèle de financement',
    hint: 'Le titre, l’introduction et l’encadré sur l’indépendance, puis les sources de revenus et leurs parts.',
    groups: [
      {
        key: 'funding-fields',
        fields: [
          {
            base: 'funding_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Notre modèle de financement',
          },
          {
            base: 'funding_intro',
            label: 'Texte d’introduction',
            enLabel: 'Intro paragraph',
            placeholder: 'Comment le journal est financé, et à quelles conditions.',
            multiline: true,
            rows: 5,
          },
          {
            base: 'funding_note',
            label: 'Encadré (indépendance, rapport financier)',
            enLabel: 'Highlight box',
            placeholder: 'Le journal publie chaque année son rapport financier…',
            multiline: true,
            rows: 5,
          },
        ],
      },
      {
        key: 'funding-blocks',
        label: 'Les sources de financement',
        hint: 'Une source par ligne, avec sa part en pourcentage (0 à 100) et une phrase de détail.',
        kind: 'funding',
        addLabel: 'Ajouter une source',
      },
    ],
  },
  {
    key: 'team',
    title: '7 · Notre équipe',
    hint: 'Le titre et l’introduction de la section, les membres et leurs photos, puis les coordonnées affichées en bas de page.',
    groups: [
      {
        key: 'team-fields',
        fields: [
          {
            base: 'team_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Notre équipe',
          },
          {
            base: 'team_text',
            label: 'Texte d’introduction',
            enLabel: 'Intro paragraph',
            multiline: true,
            rows: 5,
          },
        ],
      },
      {
        key: 'team-blocks',
        label: 'Les membres de l’équipe',
        hint: 'Chaque membre a un nom, une fonction, une présentation et une photo (JPG, PNG ou WEBP).',
        kind: 'team',
        addLabel: 'Ajouter un membre',
      },
      {
        key: 'team-contact',
        label: 'Coordonnées affichées en bas de page',
        hint: 'Adresse, téléphone, courriel et horaires. Un champ laissé vide n’apparaît pas sur la page.',
        fields: [
          {
            base: 'contact_title',
            label: 'Titre du bloc',
            enLabel: 'Block heading',
            placeholder: 'Nous contacter',
          },
          {
            base: 'contact_address',
            label: 'Adresse',
            enLabel: 'Address',
            placeholder: '4, Rue Souvenir, Delmas 75, Haïti',
            multiline: true,
            rows: 3,
          },
          {
            base: 'contact_phone',
            label: 'Téléphone',
            enLabel: 'Phone',
            placeholder: '+509 39 16 4452',
          },
          {
            base: 'contact_email',
            label: 'Adresse courriel',
            enLabel: 'Email address',
            placeholder: 'redaction@sa509.com',
          },
          {
            base: 'contact_hours',
            label: 'Horaires d’ouverture',
            enLabel: 'Opening hours',
            placeholder: 'Lundi au vendredi, 8 h – 17 h',
            multiline: true,
            rows: 3,
          },
        ],
      },
    ],
  },
];

const EDITOR_SECTIONS: SectionDef[] = [
  { ...SECTIONS[0], title: '1 · Qui sommes-nous ?', groups: [...SECTIONS[0].groups, ...SECTIONS[2].groups] },
  { ...SECTIONS[1], title: '2 · Ce que nous faisons', groups: [...SECTIONS[1].groups, ...SECTIONS[4].groups] },
  { ...SECTIONS[3], title: '3 · Nos valeurs' },
  { ...SECTIONS[5], title: '4 · Notre modèle de financement' },
  { ...SECTIONS[6], title: '5 · Notre équipe' },
];

const IMAGE_SECTIONS: Record<AboutImageSection, string> = {
  work: 'Photo de ce que nous faisons',
  values: 'Photo de nos valeurs',
  funding: 'Photo du financement',
};

const isImageSection = (key: string): key is AboutImageSection =>
  Object.prototype.hasOwnProperty.call(IMAGE_SECTIONS, key);

interface SectionImageDraft {
  image_path: string | null;
  image_url: string | null;
  preview: string;
}

const emptySectionImages = (): Record<AboutImageSection, SectionImageDraft> => ({
  work: { image_path: null, image_url: null, preview: '' },
  values: { image_path: null, image_url: null, preview: '' },
  funding: { image_path: null, image_url: null, preview: '' },
});

const defaultBlocks = (kind: AboutBlockKind): AboutBlockDraft[] => {
  const make = (index: number) => ({ ...newBlock(kind, index + 1), id: crypto.randomUUID() });
  if (kind === 'value') return aboutValues.map((value, index) => ({
    ...make(index), meta: value.icon, title_fr: value.title.fr, title_en: value.title.en,
    text_fr: value.text.fr, text_en: value.text.en,
  }));
  if (kind === 'team') return aboutTeam.map((member, index) => ({
    ...make(index), title_fr: member.name, title_en: member.name,
    subtitle_fr: member.role.fr, subtitle_en: member.role.en,
    text_fr: member.bio.fr, text_en: member.bio.en, image_url: member.image,
  }));
  if (kind === 'mission') return ([1, 2, 3] as const).map((number, index) => ({
    ...make(index), title_fr: fr[`aboutPage.mission${number}Title`], title_en: en[`aboutPage.mission${number}Title`],
    text_fr: fr[`aboutPage.mission${number}Text`], text_en: en[`aboutPage.mission${number}Text`],
  }));
  if (kind === 'funding') return ([1, 2, 3, 4] as const).map((number, index) => ({
    ...make(index), meta: ['45', '25', '20', '10'][index],
    title_fr: fr[`aboutPage.funding${number}Name`], title_en: en[`aboutPage.funding${number}Name`],
    text_fr: fr[`aboutPage.funding${number}Text`], text_en: en[`aboutPage.funding${number}Text`],
  }));
  return [];
};

const pageDefaults = {
  identity: { kicker: 'aboutPage.kicker', title: 'aboutPage.title', lead: 'aboutPage.lead', story_title: 'aboutPage.storyTitle', story1: 'aboutPage.story1', story2: 'aboutPage.story2' },
  work: { mission_title: 'aboutPage.missionKicker', mission_intro: 'aboutPage.missionIntro', cta_title: 'aboutPage.vision', cta_text: 'aboutPage.visionIntro' },
  values: { values_kicker: 'aboutPage.values' },
  funding: { funding_title: 'aboutPage.funding', funding_intro: 'aboutPage.fundingIntro', funding_note: 'aboutPage.fundingNote' },
  team: { team_title: 'aboutPage.team', team_text: 'aboutPage.teamText' },
} as const;

export default function AboutEditor() {
  const [page, setPage] = useState<AboutPageDraft>(emptyAboutPage());
  const [blocks, setBlocks] = useState<Record<AboutBlockKind, AboutBlockDraft[]>>({
    stat: [],
    timeline: [],
    value: [],
    team: [],
    mission: [],
    funding: [],
  });
  const [deleted, setDeleted] = useState<Partial<Record<AboutBlockKind, string[]>>>({});
  const [sections, setSections] = useState<AboutSection[]>([]);
  const [sectionImages, setSectionImages] = useState(emptySectionImages);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [heroPreview, setHeroPreview] = useState('');
  const [storyPreview, setStoryPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showEn, setShowEn] = useState(false);
  const [contactReady, setContactReady] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [preserveDefaultStory, setPreserveDefaultStory] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { page: row, blocks: rows, sections: savedSections } = await fetchAboutContent();
      const grouped = groupBlocks(row, rows);
      const draft = grouped.page ?? emptyAboutPage();
      const hasStory = Boolean(draft.story1_fr?.trim() || draft.story2_fr?.trim() || draft.story3_fr?.trim());
      setPreserveDefaultStory(!hasStory && !savedSections.some((item) => item.section === 'identity' && item.configured === 1));
      if (!draft.hero_path && !draft.hero_url && row?.hero_url !== '' &&
        !savedSections.some((item) => item.section === 'identity' && item.configured === 1)) {
        draft.hero_url = DEFAULT_ABOUT_HERO;
      }
      for (const [section, defaults] of Object.entries(pageDefaults)) {
        if (savedSections.some((item) => item.section === section && item.configured === 1)) continue;
        for (const [base, translation] of Object.entries(defaults)) {
          if (hasStory && (base === 'story1' || base === 'story2')) continue;
          const frKey = `${base}_fr` as keyof AboutPageDraft;
          const enKey = `${base}_en` as keyof AboutPageDraft;
          if (!draft[frKey]) {
            draft[frKey] = fr[translation];
            if (!draft[enKey]) draft[enKey] = en[translation];
          }
        }
      }
      setPage(draft);
      const initialBlocks = (section: AboutSectionKey, kind: AboutBlockKind, items: typeof rows) =>
        items.length || savedSections.some((item) => item.section === section && item.configured === 1)
          ? items.map(toBlockDraft) : defaultBlocks(kind);
      setBlocks({
        stat: grouped.stats.map(toBlockDraft),
        timeline: grouped.timeline.map(toBlockDraft),
        value: initialBlocks('values', 'value', grouped.values),
        team: initialBlocks('team', 'team', grouped.team),
        mission: initialBlocks('work', 'mission', grouped.mission),
        funding: initialBlocks('funding', 'funding', grouped.funding),
      });
      setDeleted({});
      setSections(savedSections);
      setContactReady(!row || aboutPageSupportsContact(row));
      const images = emptySectionImages();
      await Promise.all(savedSections.map(async (section) => {
        if (isImageSection(section.section)) {
          images[section.section] = {
            image_path: section.image_path,
            image_url: section.image_url,
            preview: await aboutImageUrl(section),
          };
        }
      }));
      setSectionImages(images);

      if (draft.hero_path || draft.hero_url) {
        const heroUrl =
          await aboutImageUrl({ image_path: draft.hero_path, image_url: draft.hero_url });
        setHeroPreview(heroUrl);
      } else {
        setHeroPreview('');
      }

      if (row && (row.story_image_path || row.story_image_url)) {
        setStoryPreview(
          await aboutImageUrl({
            image_path: row.story_image_path,
            image_url: row.story_image_url,
          }),
        );
      } else {
        setStoryPreview('');
      }

      const entries = await Promise.all(
        grouped.team.map(async (member) => [member.id, await aboutImageUrl(member)] as const),
      );
      setPreviews(Object.fromEntries(entries));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Impossible de charger la page À propos.');
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateField = (base: string, suffix: 'fr' | 'en', value: string) => {
    setPage((current) => ({ ...current, [`${base}_${suffix}`]: value }) as AboutPageDraft);
    setNotice('');
  };

  const updateBlock = (kind: AboutBlockKind, index: number, patch: Partial<AboutBlockDraft>) => {
    setBlocks((current) => ({
      ...current,
      [kind]: current[kind].map((block, i) => (i === index ? { ...block, ...patch } : block)),
    }));
    setNotice('');
  };

  const addBlock = (kind: AboutBlockKind) => {
    setBlocks((current) => ({
      ...current,
      [kind]: [...current[kind], { ...newBlock(kind, current[kind].length + 1), id: crypto.randomUUID() }],
    }));
    setNotice('');
  };

  const removeBlock = (kind: AboutBlockKind, index: number) => {
    const target = blocks[kind][index];
    if (target?.id) {
      const id = target.id;
      setDeleted((current) => ({ ...current, [kind]: [...(current[kind] ?? []), id] }));
    }
    setBlocks((current) => ({
      ...current,
      [kind]: current[kind].filter((_, i) => i !== index),
    }));
    setNotice('');
  };

  const moveBlock = (kind: AboutBlockKind, index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks[kind].length) return;
    setBlocks((current) => {
      const next = [...current[kind]];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...current, [kind]: next };
    });
  };

  const removeImage = async (target: AboutSectionImage) => {
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await removeAboutSectionImage(target);
      if (isImageSection(target.section)) {
        setSections((current) => current.map((item) => item.section === target.section
          ? { ...item, image_path: null, image_url: null }
          : item));
      }
      setNotice('Photo retirée.');
    } finally {
      setSaving(false);
    }
  };

  const save = async (section: SectionDef, visible = true) => {
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const key = section.key as AboutSectionKey;
      const kind = section.groups.find((group) => group.kind)?.kind;
      const currentSection = sections.find((item) => item.section === key);
      const fields: Partial<AboutPageDraft> = {};
      if (visible) {
        for (const group of section.groups) {
          if (group.key === 'team-contact' && !contactReady) continue;
          for (const field of group.fields ?? []) {
            for (const suffix of ['fr', 'en'] as const) {
              const fieldKey = `${field.base}_${suffix}` as keyof AboutPageDraft;
              fields[fieldKey] = page[fieldKey];
            }
          }
        }
        if (key === 'identity') {
          // Conserver le texte public par défaut lors de la première sauvegarde.
          if (preserveDefaultStory) {
            fields.story1_fr = page.story1_fr;
            fields.story1_en = page.story1_en;
            fields.story2_fr = page.story2_fr;
            fields.story2_en = page.story2_en;
          }
          fields.hero_path = page.hero_path;
          fields.hero_url = page.hero_url;
          fields.story_image_path = page.story_image_path;
          fields.story_image_url = page.story_image_url;
        }
      }
      const image = isImageSection(key)
        ? (visible
          ? { image_path: sectionImages[key].image_path, image_url: sectionImages[key].image_url }
          : { image_path: currentSection?.image_path ?? null, image_url: currentSection?.image_url ?? null })
        : { image_path: null, image_url: null };
      await saveAboutSection(key, visible, fields, visible && kind ? blocks[kind] : [], visible && kind ? deleted[kind] ?? [] : [], image);
      if (key === 'identity' && visible) setPreserveDefaultStory(false);
      setSections((current) => [...current.filter((item) => item.section !== key), {
        section: key, visible: visible ? 1 : 0, configured: visible ? 1 : currentSection?.configured ?? 0,
        image_path: image.image_path, image_url: image.image_url,
      }]);
      if (visible && kind) setDeleted((current) => ({ ...current, [kind]: [] }));
      setNotice(visible ? 'Section enregistrée.' : 'Section retirée de la page. Vous pouvez la rétablir.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-sm text-foreground-600">
        <span className="flex h-4 w-4 animate-spin items-center justify-center">
          <i className="ri-loader-4-line" />
        </span>
        Ouverture de la page À propos…
      </div>
    );
  }

  if (loadFailed) return <p role="alert" className="py-8 text-accent-700">{error}</p>;

  return (
    <div className="py-8">
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">Page À propos</h2>
          <p className="mt-1 max-w-2xl text-sm text-foreground-600">
            Cinq sections indépendantes, dans l’ordre de la page. Enregistrez chaque section séparément.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/a-propos"
            className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-foreground-950/40"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className="ri-external-link-line" />
            </span>
            Voir la page
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-5 border-l-2 border-primary-600 bg-primary-50 px-3 py-2 text-sm text-primary-800">
          {notice}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {EDITOR_SECTIONS.map((section) => (
            <section
              key={section.key}
              className="border border-foreground-950/15 bg-background-100 p-4 md:p-5"
            >
              <h3 className="font-heading text-base font-extrabold tracking-tight">{section.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-foreground-600">{section.hint}</p>
              {sections.find((item) => item.section === section.key)?.visible === 0 && (
                <p className="mt-2 text-sm text-accent-700">Cette section est retirée de la page.</p>
              )}

              <div className="mt-4 space-y-5">
                {section.key === 'identity' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <AboutImageField id="hero_image" label="Photo d’en-tête" folder="header"
                      imagePath={page.hero_path} imageUrl={page.hero_url ?? ''} preview={heroPreview}
                      disabled={saving} onRemove={() => removeImage({ section: 'identity', image: 'hero' })}
                      onChange={(next) => {
                        setPage((current) => ({ ...current, hero_path: next.image_path, hero_url: next.image_url }));
                        setHeroPreview(next.preview);
                      }} />
                    <AboutImageField id="story_image" label="Photo de la ligne éditoriale" folder="header"
                      imagePath={page.story_image_path} imageUrl={page.story_image_url ?? ''} preview={storyPreview}
                      disabled={saving} onRemove={() => removeImage({ section: 'identity', image: 'story' })}
                      onChange={(next) => {
                        setPage((current) => ({ ...current, story_image_path: next.image_path, story_image_url: next.image_url }));
                        setStoryPreview(next.preview);
                      }} />
                  </div>
                )}
                {isImageSection(section.key) && (
                  <AboutImageField id={`${section.key}_image`} label={IMAGE_SECTIONS[section.key]} folder={section.key}
                    imagePath={sectionImages[section.key].image_path}
                    imageUrl={sectionImages[section.key].image_url ?? ''}
                    preview={sectionImages[section.key].preview}
                    disabled={saving}
                    onRemove={() => {
                      if (!isImageSection(section.key)) throw new Error('Section invalide.');
                      return removeImage({ section: section.key, image: 'section' });
                    }}
                    onChange={(next) => {
                      const key = section.key;
                      if (isImageSection(key)) setSectionImages((current) => ({ ...current, [key]: next }));
                    }} />
                )}
                {section.groups.map((group, groupIndex) => (
                  <div
                    key={group.key}
                    className={groupIndex > 0 ? 'border-t border-foreground-950/10 pt-4' : ''}
                  >
                    {group.label && (
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-700">
                            {group.label}
                          </h4>
                          {group.hint && (
                            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-foreground-600">
                              {group.hint}
                            </p>
                          )}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-3 border-t border-foreground-950/10 pt-4">
                          <button type="button" disabled={saving} onClick={() => void save(section)}
                            className="bg-primary-800 px-4 py-2 font-label text-xs font-bold text-background-50 disabled:opacity-60">
                            Enregistrer cette section
                          </button>
                          <button type="button" disabled={saving || sections.find((item) => item.section === section.key)?.visible === 0}
                            onClick={() => {
                              if (window.confirm('Supprimer cette section de la page ? Son contenu restera disponible pour la rétablir.')) void save(section, false);
                            }}
                            className="border border-accent-700 px-4 py-2 font-label text-xs font-bold text-accent-700 disabled:opacity-50">
                            Supprimer de la page
                          </button>
                        </div>
                        {group.kind && (
                          <button
                            type="button"
                            onClick={() => addBlock(group.kind as AboutBlockKind)}
                            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700"
                          >
                            <span className="flex h-4 w-4 items-center justify-center">
                              <i className="ri-add-line" />
                            </span>
                            {group.addLabel}
                          </button>
                        )}
                      </div>
                    )}

                    {group.fields && (
                      <div className={`space-y-3.5 ${group.label ? 'mt-3' : ''}`}>
                        {group.key === 'team-contact' && !contactReady && (
                          <p className="warning-colors border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-[11px] leading-relaxed text-accent-800">
                            Ce bloc s’affiche déjà sur la page avec son contenu de départ. Les textes
                            saisis ici seront enregistrés dès que les champs de contact seront
                            activés dans le Backend.
                          </p>
                        )}
                        {group.fields.map((field) => (
                          <div key={field.base} className="space-y-2.5">
                            <AboutInput
                              id={`${field.base}_fr`}
                              label={field.label}
                              value={String(
                                (page as unknown as Record<string, string>)[`${field.base}_fr`] ?? '',
                              )}
                              onChange={(value) => updateField(field.base, 'fr', value)}
                              placeholder={field.placeholder}
                              multiline={field.multiline}
                              rows={field.rows}
                            />
                            {showEn && (
                              <AboutInput
                                id={`${field.base}_en`}
                                label={`${field.enLabel} (English)`}
                                value={String(
                                  (page as unknown as Record<string, string>)[`${field.base}_en`] ?? '',
                                )}
                                onChange={(value) => updateField(field.base, 'en', value)}
                                placeholder="Laissez vide pour afficher la version française"
                                multiline={field.multiline}
                                rows={field.rows}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {group.kind && (
                      <>
                        {blocks[group.kind].length === 0 ? (
                          <p className="mt-3 border border-dashed border-foreground-950/20 px-3 py-6 text-center text-xs text-foreground-500">
                            Aucun élément pour l’instant. Ce bloc n’apparaîtra pas sur la page.
                          </p>
                        ) : (
                          <ul className="mt-3 space-y-3">
                            {blocks[group.kind].map((block, index) => (
                              <AboutBlockCard
                                key={block.id ?? `${group.kind}-${index}`}
                                kind={group.kind as AboutBlockKind}
                                draft={block}
                                preview={
                                  (block.id
                                    ? previews[block.id]
                                    : previews[`${group.kind}-${index}`]) ??
                                  block.image_url ??
                                  ''
                                }
                                showEn={showEn}
                                index={index}
                                total={blocks[group.kind as AboutBlockKind].length}
                                onChange={(patch) =>
                                  updateBlock(group.kind as AboutBlockKind, index, patch)
                                }
                                onImagePreview={(preview) => {
                                  const key = block.id ?? `${group.kind}-${index}`;
                                  setPreviews((current) => ({ ...current, [key]: preview }));
                                }}
                                onMove={(direction) =>
                                  moveBlock(group.kind as AboutBlockKind, index, direction)
                                }
                                onRemove={() => removeBlock(group.kind as AboutBlockKind, index)}
                              />
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="space-y-5">
          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Version anglaise</span>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground-600">
              Le site s’affiche en français et en anglais. Activez la version anglaise pour saisir les
              textes traduits ; laissés vides, ils reprennent le français.
            </p>
            <button
              type="button"
              onClick={() => setShowEn((current) => !current)}
              aria-pressed={showEn}
              className={`mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap border px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] transition-colors ${
                showEn
                  ? 'border-primary-700 bg-primary-800 text-background-50'
                  : 'border-foreground-950/20 text-foreground-700 hover:border-primary-600 hover:text-primary-700'
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center">
                <i className={showEn ? 'ri-toggle-fill' : 'ri-toggle-line'} />
              </span>
              {showEn ? 'Champs anglais affichés' : 'Afficher les champs anglais'}
            </button>
          </div>

          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Comment ça marche</span>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-foreground-700">
              <li className="flex gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                  <i className="ri-check-line" />
                </span>
                Chaque section de la page correspond à un bloc ci-contre, dans le même ordre.
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                  <i className="ri-check-line" />
                </span>
                Les flèches réordonnent les éléments ; « Retirer » les supprime après enregistrement.
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                  <i className="ri-check-line" />
                </span>
                Enregistrez chaque section séparément. Une section retirée peut être rétablie en l’enregistrant.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}