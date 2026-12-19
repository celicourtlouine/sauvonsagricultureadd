import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  aboutImageUrl,
  aboutPageSupportsContact,
  deleteAboutBlocks,
  emptyAboutPage,
  fetchAboutContent,
  groupBlocks,
  newBlock,
  saveAboutBlocks,
  saveAboutPage,
  toBlockDraft,
  type AboutBlockDraft,
  type AboutBlockKind,
  type AboutPageDraft,
} from '@/lib/about';
import {
  AboutImageField,
  AboutInput,
  aboutLabelClass,
} from '@/pages/redaction/components/about/AboutFields';
import AboutBlockCard from '@/pages/redaction/components/about/AboutBlockCard';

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
    hint: 'Le sur-titre, le grand titre et le chapeau affichés en haut de la page. La photo d’en-tête se règle dans la colonne de droite.',
    groups: [
      {
        key: 'identity-fields',
        fields: [
          { base: 'kicker', label: 'Sur-titre', enLabel: 'Kicker', placeholder: 'Qui sommes-nous' },
          {
            base: 'title',
            label: 'Titre principal',
            enLabel: 'Main heading',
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
    hint: 'Le titre et l’introduction de la section « Notre travail », puis la liste des engagements.',
    groups: [
      {
        key: 'work-fields',
        fields: [
          {
            base: 'mission_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Notre travail',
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
            base: 'story_kicker',
            label: 'Sur-titre de la section',
            enLabel: 'Section kicker',
            placeholder: 'Notre ligne éditoriale',
          },
          {
            base: 'story_title',
            label: 'Titre de la section',
            enLabel: 'Section heading',
            placeholder: 'Ce que nous racontons, et comment',
          },
          {
            base: 'story1',
            label: 'Paragraphe 1',
            enLabel: 'Paragraph 1',
            multiline: true,
            rows: 6,
          },
          {
            base: 'story2',
            label: 'Paragraphe 2',
            enLabel: 'Paragraph 2',
            multiline: true,
            rows: 6,
          },
          {
            base: 'story3',
            label: 'Paragraphe 3 (facultatif)',
            enLabel: 'Paragraph 3 (optional)',
            multiline: true,
            rows: 6,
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

const BLOCK_KINDS: AboutBlockKind[] = ['stat', 'mission', 'value', 'funding', 'team'];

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
  const [deleted, setDeleted] = useState<string[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [heroPreview, setHeroPreview] = useState('');
  const [storyPreview, setStoryPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showEn, setShowEn] = useState(false);
  const [contactReady, setContactReady] = useState(true);
  const [hasSavedPage, setHasSavedPage] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { page: row, blocks: rows } = await fetchAboutContent();
      const grouped = groupBlocks(row, rows);
      setPage(grouped.page ?? emptyAboutPage());
      setBlocks({
        stat: grouped.stats.map(toBlockDraft),
        timeline: grouped.timeline.map(toBlockDraft),
        value: grouped.values.map(toBlockDraft),
        team: grouped.team.map(toBlockDraft),
        mission: grouped.mission.map(toBlockDraft),
        funding: grouped.funding.map(toBlockDraft),
      });
      setDeleted([]);
      setContactReady(aboutPageSupportsContact(row));
      setHasSavedPage(Boolean(row));

      if (row) {
        const heroUrl =
          row.hero_path || row.hero_url
            ? await aboutImageUrl({ image_path: row.hero_path, image_url: row.hero_url })
            : '';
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
      [kind]: [...current[kind], newBlock(kind, current[kind].length + 1)],
    }));
    setNotice('');
  };

  const removeBlock = (kind: AboutBlockKind, index: number) => {
    const target = blocks[kind][index];
    if (target?.id) setDeleted((current) => [...current, target.id as string]);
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

  const save = async () => {
    setError('');
    setNotice('');

    if (!page.title_fr.trim()) {
      setError('Le titre principal est obligatoire.');
      return;
    }

    setSaving(true);
    try {
      await saveAboutPage(page, { includeContact: contactReady });

      const ordered: AboutBlockDraft[] = BLOCK_KINDS.flatMap((kind) =>
        blocks[kind].map((block, index) => ({
          ...block,
          kind,
          sort_order: index + 1,
        })),
      );
      await saveAboutBlocks(ordered);
      if (deleted.length > 0) await deleteAboutBlocks(deleted);

      await load();
      setNotice('Page À propos enregistrée. Les changements sont visibles en ligne.');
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

  return (
    <div className="py-8">
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">Page À propos</h2>
          <p className="mt-1 max-w-2xl text-sm text-foreground-600">
            Sept sections, dans l’ordre de la page. Aucun texte n’est limité en caractères.
            Enregistrez, puis ouvrez la page pour vérifier le résultat.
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
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap bg-primary-800 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-primary-900 disabled:opacity-60"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className={saving ? 'ri-loader-4-line animate-spin' : 'ri-save-3-line'} />
            </span>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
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

      {!hasSavedPage && (
        <div className="warning-colors mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2.5 text-sm leading-relaxed text-accent-900">
          <p className="font-label text-[10px] font-extrabold uppercase tracking-[0.16em]">
            Première modification
          </p>
          <p className="mt-1">
            Les champs sont encore vides : la page affiche aujourd’hui ses textes de départ. Tout ce
            que vous saisissez ici remplace ces textes, et un champ laissé vide conserve le texte
            d’origine.
          </p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {SECTIONS.map((section) => (
            <section
              key={section.key}
              className="border border-foreground-950/15 bg-background-100 p-4 md:p-5"
            >
              <h3 className="font-heading text-base font-extrabold tracking-tight">{section.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-foreground-600">{section.hint}</p>

              <div className="mt-4 space-y-5">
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
            <AboutImageField
              id="hero_image"
              label="Photo d’en-tête"
              folder="header"
              imagePath={page.hero_path}
              imageUrl={page.hero_url ?? ''}
              preview={heroPreview}
              onChange={(next) => {
                setPage((current) => ({
                  ...current,
                  hero_path: next.image_path,
                  hero_url: next.image_url,
                }));
                setHeroPreview(next.preview);
                setNotice('');
              }}
              hint="Photo à l’horizontale, format paysage 16/9 idéalement."
            />
          </div>

          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <AboutImageField
              id="story_image"
              label="Photo de la ligne éditoriale"
              folder="header"
              imagePath={page.story_image_path}
              imageUrl={page.story_image_url ?? ''}
              preview={storyPreview}
              onChange={(next) => {
                setPage((current) => ({
                  ...current,
                  story_image_path: next.image_path,
                  story_image_url: next.image_url,
                }));
                setStoryPreview(next.preview);
                setNotice('');
              }}
              hint="Photo à l’horizontale, format paysage 16/9 idéalement."
            />
          </div>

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
                Un champ laissé vide conserve le texte d’origine de la page.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}