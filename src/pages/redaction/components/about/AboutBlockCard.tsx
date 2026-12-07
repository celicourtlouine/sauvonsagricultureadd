import type { AboutBlockDraft, AboutBlockKind } from '@/lib/about';
import { AboutImageField, AboutInput } from '@/pages/redaction/components/about/AboutFields';

interface Props {
  kind: AboutBlockKind;
  draft: AboutBlockDraft;
  preview: string;
  showEn: boolean;
  index: number;
  total: number;
  onChange: (patch: Partial<AboutBlockDraft>) => void;
  onImagePreview: (preview: string) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}

const ICON_CHOICES = [
  'ri-plant-line',
  'ri-file-search-line',
  'ri-bar-chart-grouped-line',
  'ri-video-line',
  'ri-calendar-event-line',
  'ri-compass-3-line',
  'ri-quill-pen-line',
  'ri-footprint-line',
  'ri-scales-3-line',
  'ri-translate-2',
  'ri-leaf-line',
  'ri-water-flash-line',
  'ri-team-line',
  'ri-lightbulb-line',
  'ri-book-open-line',
];

const kindTitle: Record<AboutBlockKind, string> = {
  stat: 'Chiffre',
  timeline: 'Étape',
  value: 'Valeur',
  team: 'Membre de l’équipe',
  mission: 'Engagement',
  funding: 'Source de financement',
};

export default function AboutBlockCard({
  kind,
  draft,
  preview,
  showEn,
  index,
  total,
  onChange,
  onImagePreview,
  onMove,
  onRemove,
}: Props) {
  return (
    <li className="border border-foreground-950/15 bg-background-50 p-3 md:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 min-w-6 items-center justify-center bg-foreground-950 px-1.5 font-label text-[10px] font-extrabold text-background-50">
            {index + 1}
          </span>
          <span className="font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-500">
            {kindTitle[kind]}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Monter"
            className="flex h-7 w-7 cursor-pointer items-center justify-center border border-foreground-950/15 text-foreground-600 hover:border-primary-600 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <i className="ri-arrow-up-line" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Descendre"
            className="flex h-7 w-7 cursor-pointer items-center justify-center border border-foreground-950/15 text-foreground-600 hover:border-primary-600 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <i className="ri-arrow-down-line" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap px-2 py-1 font-label text-[10px] font-extrabold uppercase tracking-[0.12em] text-accent-700 hover:text-accent-900"
          >
            <i className="ri-delete-bin-line" /> Retirer
          </button>
        </div>
      </div>

      <div className={`mt-3 grid grid-cols-1 gap-3 ${kind === 'team' ? 'sm:grid-cols-[1fr_190px]' : ''}`}>
        <div className="min-w-0 space-y-3">
          {kind === 'stat' && (
            <>
              <AboutInput
                id={`stat-value-${index}`}
                label="Chiffre affiché"
                value={draft.meta}
                onChange={(value) => onChange({ meta: value })}
                placeholder="1 400"
              />
              <AboutInput
                id={`stat-label-${index}`}
                label="Légende (français)"
                value={draft.title_fr}
                onChange={(value) => onChange({ title_fr: value })}
                placeholder="enquêtes publiées depuis 2019"
              />
              {showEn && (
                <AboutInput
                  id={`stat-label-en-${index}`}
                  label="Caption (English)"
                  value={draft.title_en}
                  onChange={(value) => onChange({ title_en: value })}
                  placeholder="stories published since 2019"
                />
              )}
            </>
          )}

          {kind === 'timeline' && (
            <>
              <AboutInput
                id={`timeline-year-${index}`}
                label="Année"
                value={draft.meta}
                onChange={(value) => onChange({ meta: value })}
                placeholder="2025"
              />
              <AboutInput
                id={`timeline-title-${index}`}
                label="Intitulé (français)"
                value={draft.title_fr}
                onChange={(value) => onChange({ title_fr: value })}
                placeholder="Documentaires et données"
              />
              <AboutInput
                id={`timeline-text-${index}`}
                label="Détail (français)"
                value={draft.text_fr}
                onChange={(value) => onChange({ text_fr: value })}
                multiline
                rows={3}
              />
              {showEn && (
                <>
                  <AboutInput
                    id={`timeline-title-en-${index}`}
                    label="Heading (English)"
                    value={draft.title_en}
                    onChange={(value) => onChange({ title_en: value })}
                  />
                  <AboutInput
                    id={`timeline-text-en-${index}`}
                    label="Detail (English)"
                    value={draft.text_en}
                    onChange={(value) => onChange({ text_en: value })}
                    multiline
                    rows={3}
                  />
                </>
              )}
            </>
          )}

          {kind === 'value' && (
            <>
              <div className="min-w-0">
                <AboutInput
                  id={`value-icon-${index}`}
                  label="Icône"
                  value={draft.meta}
                  onChange={(value) => onChange({ meta: value })}
                  placeholder="ri-leaf-line"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ICON_CHOICES.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => onChange({ meta: icon })}
                      aria-label={`Utiliser l’icône ${icon}`}
                      className={`flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors ${
                        draft.meta === icon
                          ? 'border-primary-700 bg-primary-50 text-primary-700'
                          : 'border-foreground-950/15 text-foreground-600 hover:border-primary-600'
                      }`}
                    >
                      <i className={icon} />
                    </button>
                  ))}
                </div>
              </div>
              <AboutInput
                id={`value-title-${index}`}
                label="Titre (français)"
                value={draft.title_fr}
                onChange={(value) => onChange({ title_fr: value })}
                placeholder="Le terrain d’abord"
              />
              <AboutInput
                id={`value-text-${index}`}
                label="Texte (français)"
                value={draft.text_fr}
                onChange={(value) => onChange({ text_fr: value })}
                multiline
                rows={4}
              />
              {showEn && (
                <>
                  <AboutInput
                    id={`value-title-en-${index}`}
                    label="Title (English)"
                    value={draft.title_en}
                    onChange={(value) => onChange({ title_en: value })}
                  />
                  <AboutInput
                    id={`value-text-en-${index}`}
                    label="Body (English)"
                    value={draft.text_en}
                    onChange={(value) => onChange({ text_en: value })}
                    multiline
                    rows={4}
                  />
                </>
              )}
            </>
          )}

          {kind === 'mission' && (
            <>
              <div className="min-w-0">
                <AboutInput
                  id={`mission-icon-${index}`}
                  label="Icône"
                  value={draft.meta}
                  onChange={(value) => onChange({ meta: value })}
                  placeholder="ri-plant-line"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ICON_CHOICES.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => onChange({ meta: icon })}
                      aria-label={`Utiliser l’icône ${icon}`}
                      className={`flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors ${
                        draft.meta === icon
                          ? 'border-primary-700 bg-primary-50 text-primary-700'
                          : 'border-foreground-950/15 text-foreground-600 hover:border-primary-600'
                      }`}
                    >
                      <i className={icon} />
                    </button>
                  ))}
                </div>
              </div>
              <AboutInput
                id={`mission-title-${index}`}
                label="Intitulé (français)"
                value={draft.title_fr}
                onChange={(value) => onChange({ title_fr: value })}
                placeholder="Informer celles et ceux qui cultivent"
              />
              <AboutInput
                id={`mission-text-${index}`}
                label="Texte (français)"
                value={draft.text_fr}
                onChange={(value) => onChange({ text_fr: value })}
                multiline
                rows={4}
              />
              {showEn && (
                <>
                  <AboutInput
                    id={`mission-title-en-${index}`}
                    label="Heading (English)"
                    value={draft.title_en}
                    onChange={(value) => onChange({ title_en: value })}
                  />
                  <AboutInput
                    id={`mission-text-en-${index}`}
                    label="Body (English)"
                    value={draft.text_en}
                    onChange={(value) => onChange({ text_en: value })}
                    multiline
                    rows={4}
                  />
                </>
              )}
            </>
          )}

          {kind === 'funding' && (
            <>
              <AboutInput
                id={`funding-share-${index}`}
                label="Part en pourcentage"
                value={draft.meta}
                onChange={(value) => onChange({ meta: value.replace(/[^0-9]/g, '').slice(0, 3) })}
                placeholder="46"
                hint="Un nombre entre 0 et 100, sans le signe %."
              />
              <AboutInput
                id={`funding-name-${index}`}
                label="Nom de la source (français)"
                value={draft.title_fr}
                onChange={(value) => onChange({ title_fr: value })}
                placeholder="Dons de lecteurs"
              />
              <AboutInput
                id={`funding-text-${index}`}
                label="Détail (français)"
                value={draft.text_fr}
                onChange={(value) => onChange({ text_fr: value })}
                multiline
                rows={3}
              />
              {showEn && (
                <>
                  <AboutInput
                    id={`funding-name-en-${index}`}
                    label="Source name (English)"
                    value={draft.title_en}
                    onChange={(value) => onChange({ title_en: value })}
                  />
                  <AboutInput
                    id={`funding-text-en-${index}`}
                    label="Detail (English)"
                    value={draft.text_en}
                    onChange={(value) => onChange({ text_en: value })}
                    multiline
                    rows={3}
                  />
                </>
              )}
            </>
          )}

          {kind === 'team' && (
            <>
              <AboutInput
                id={`team-name-${index}`}
                label="Nom"
                value={draft.title_fr}
                onChange={(value) => onChange({ title_fr: value, title_en: value })}
                placeholder="Nadège Pierre-Louis"
              />
              <AboutInput
                id={`team-role-${index}`}
                label="Fonction (français)"
                value={draft.subtitle_fr}
                onChange={(value) => onChange({ subtitle_fr: value })}
                placeholder="Rédactrice en chef"
              />
              <AboutInput
                id={`team-bio-${index}`}
                label="Présentation (français)"
                value={draft.text_fr}
                onChange={(value) => onChange({ text_fr: value })}
                multiline
                rows={4}
              />
              {showEn && (
                <>
                  <AboutInput
                    id={`team-role-en-${index}`}
                    label="Role (English)"
                    value={draft.subtitle_en}
                    onChange={(value) => onChange({ subtitle_en: value })}
                  />
                  <AboutInput
                    id={`team-bio-en-${index}`}
                    label="Short bio (English)"
                    value={draft.text_en}
                    onChange={(value) => onChange({ text_en: value })}
                    multiline
                    rows={4}
                  />
                </>
              )}
            </>
          )}
        </div>

        {kind === 'team' && (
          <AboutImageField
            id={`team-image-${index}`}
            label="Photo du membre"
            folder="team"
            square
            imagePath={draft.image_path}
            imageUrl={draft.image_url ?? ''}
            preview={preview}
            onChange={(next) => {
              onImagePreview(next.preview);
              onChange({
                image_path: next.image_path,
                image_url: next.image_url,
              });
            }}
            hint="Portrait centré, idéalement détouré sur fond transparent (PNG). JPG, PNG ou WEBP, 5 Mo maximum."
          />
        )}
      </div>
    </li>
  );
}