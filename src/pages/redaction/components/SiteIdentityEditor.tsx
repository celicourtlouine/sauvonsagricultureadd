import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  defaultSiteIdentity,
  loadSiteIdentity,
  saveSiteIdentity,
  taglineSuggestions,
  TAGLINE_MAX,
} from '@/lib/siteIdentity';
import { BRAND_LOGO_SQUARE_URL } from '@/lib/platformServices';
import { AboutInput, aboutLabelClass } from '@/pages/redaction/components/about/AboutFields';

const LOGO_URL = BRAND_LOGO_SQUARE_URL;

export default function SiteIdentityEditor() {
  const [taglineFr, setTaglineFr] = useState('');
  const [taglineEn, setTaglineEn] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const identity = await loadSiteIdentity(true);
      setTaglineFr(identity.taglineFr);
      setTaglineEn(identity.taglineEn);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Impossible de charger l’accroche.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setError('');
    setNotice('');
    if (!taglineFr.trim()) {
      setError('Écrivez d’abord une accroche en français.');
      return;
    }
    setSaving(true);
    try {
      await saveSiteIdentity({ taglineFr, taglineEn });
      setNotice('Accroche enregistrée. Elle est déjà affichée sous le logo, sur tout le site.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  const restoreDefault = () => {
    setTaglineFr(defaultSiteIdentity.taglineFr);
    setTaglineEn(defaultSiteIdentity.taglineEn);
    setNotice('');
    setError('');
  };

  const applySuggestion = (index: number) => {
    const suggestion = taglineSuggestions[index];
    setTaglineFr(suggestion.taglineFr);
    setTaglineEn(suggestion.taglineEn);
    setNotice('');
    setError('');
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-sm text-foreground-600">
        <span className="flex h-4 w-4 animate-spin items-center justify-center">
          <i className="ri-loader-4-line" />
        </span>
        Ouverture de l’accroche du site…
      </div>
    );
  }

  const previewFr = taglineFr.trim() || defaultSiteIdentity.taglineFr;

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            Accroche du site
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-foreground-600">
            La courte phrase affichée en majuscules sous le nom du journal, dans le bandeau présent
            en haut de toutes les pages. Elle remplace l’ancienne mention « Avec vous depuis 2020 ».
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-foreground-950/40 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className="ri-external-link-line" />
            </span>
            Voir le site
          </Link>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-800 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-primary-900 disabled:opacity-60 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className={saving ? 'ri-loader-4-line animate-spin' : 'ri-save-3-line'} />
            </span>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mt-5 border-l-2 border-primary-600 bg-primary-50 px-3 py-2 text-sm text-primary-800"
        >
          {notice}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="border border-foreground-950/15 bg-background-100 p-4 md:p-5">
            <h3 className="font-heading text-base font-extrabold tracking-tight">Le texte affiché</h3>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-foreground-600">
              Une phrase courte fonctionne mieux : elle est affichée en petites majuscules, sur une
              seule ligne, à côté du logo.
            </p>

            <div className="mt-4 space-y-4">
              <AboutInput
                id="site-tagline-fr"
                label="Accroche — français"
                value={taglineFr}
                onChange={(value) => {
                  setTaglineFr(value);
                  setNotice('');
                }}
                placeholder="Un autre narratif du monde agricole"
                maxLength={TAGLINE_MAX}
                hint="Obligatoire. C’est ce texte que verront les lecteurs francophones."
              />
              <AboutInput
                id="site-tagline-en"
                label="Tagline — English (facultatif)"
                value={taglineEn}
                onChange={(value) => {
                  setTaglineEn(value);
                  setNotice('');
                }}
                placeholder="Another narrative of the farming world"
                maxLength={TAGLINE_MAX}
                hint="Utilisée quand le lecteur passe le site en anglais."
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-foreground-950/10 pt-4">
              <button
                type="button"
                onClick={restoreDefault}
                className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
              >
                <span className="flex h-4 w-4 items-center justify-center">
                  <i className="ri-arrow-go-back-line" />
                </span>
                Remettre notre accroche d’origine
              </button>
              <span className="text-[11px] text-foreground-500">
                Rien n’est appliqué tant que vous n’avez pas cliqué sur « Enregistrer ».
              </span>
            </div>
          </section>

          <section className="border border-foreground-950/15 bg-background-100 p-4 md:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-heading text-base font-extrabold tracking-tight">
                Besoin d’une autre formulation ?
              </h3>
              <span className={aboutLabelClass}>Exemples</span>
            </div>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-foreground-600">
              Cliquez sur une proposition pour la placer dans le champ, puis adaptez-la librement
              avant d’enregistrer.
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {taglineSuggestions.map((suggestion, index) => (
                <li key={suggestion.taglineFr} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => applySuggestion(index)}
                    className="w-full border border-foreground-950/15 bg-background-50 px-3 py-2.5 text-left transition-colors hover:border-primary-600 cursor-pointer"
                  >
                    <span className="block font-heading text-sm font-bold leading-snug text-foreground-900">
                      {suggestion.taglineFr}
                    </span>
                    <span className="mt-0.5 block text-[11px] italic leading-snug text-foreground-500">
                      {suggestion.taglineEn}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-5">
          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Aperçu en direct</span>
            <div className="mt-2 border border-foreground-950/15 bg-background-50 px-3 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center">
                  <img
                    src={LOGO_URL}
                    alt="Logo Sauvons l'Agriculture"
                    title="Aperçu du logo"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="min-w-0 leading-none">
                  <span className="block font-heading text-base font-extrabold uppercase tracking-[-0.01em] text-primary-700">
                    Sauvons l’Agriculture
                  </span>
                  <span className="mt-1.5 block text-[9px] font-semibold uppercase leading-snug tracking-[0.2em] text-foreground-500">
                    {previewFr}
                  </span>
                </span>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-foreground-500">
              L’aperçu utilise la mise en forme réelle du bandeau. Sur téléphone, la phrase passe à
              la ligne si nécessaire.
            </p>
          </div>

          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Qui peut modifier</span>
            <p className="mt-2 text-xs leading-relaxed text-foreground-600">
              Seuls les comptes rédacteurs validés par le chef de rédaction peuvent changer ce texte.
              La modification s’applique immédiatement sur toutes les pages, sans intervention
              technique.
            </p>
          </div>

          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Conseil de rédaction</span>
            <p className="mt-2 text-xs leading-relaxed text-foreground-600">
              Évitez les points finaux et les phrases longues : l’accroche accompagne le logo, elle ne
              le remplace pas. Deux à six mots donnent le meilleur rendu.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}