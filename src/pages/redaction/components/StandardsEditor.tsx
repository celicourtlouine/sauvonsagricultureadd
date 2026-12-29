import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStandards, saveStandards, type StandardsSection } from '@/lib/editorialStandards';
import { AboutInput } from './about/AboutFields';
import BodyEditor from './BodyEditor';

export default function StandardsEditor() {
  const [sections, setSections] = useState<StandardsSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetchStandards()
      .then((items) => { if (active) setSections(items); })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : 'Impossible de charger les sections.');
          setLoadFailed(true);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const update = (id: string, patch: Partial<StandardsSection>) => {
    setSections((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
    setNotice('');
  };
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setSections((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setNotice('');
  };
  const save = async () => {
    setError('');
    setNotice('');
    if (sections.some((item) => !item.title_fr.trim() || !item.body_fr.trim())) {
      setError('Chaque section doit comporter un titre et un texte en français.');
      return;
    }
    setSaving(true);
    try {
      await saveStandards(sections);
      setNotice('Sections enregistrées.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p role="status">Chargement des normes journalistiques…</p>;
  if (loadFailed) return <p role="alert" className="text-accent-700">{error}</p>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground-950/10 pb-4">
        <div>
          <h2 className="font-heading text-2xl font-extrabold">Normes et pratiques journalistiques</h2>
          <p className="mt-1 text-sm text-foreground-600">Ajoutez et organisez les sections, puis enregistrez pour publier les changements.</p>
        </div>
        <Link to="/normes-journalistiques" className="border border-foreground-950/20 px-4 py-2 text-sm">Voir la page</Link>
      </div>
      {error && <p role="alert" className="text-accent-700">{error}</p>}
      {notice && <p role="status" className="text-primary-700">{notice}</p>}
      <fieldset disabled={saving} className="space-y-5">
        {sections.map((section, index) => (
          <section key={section.id} className="space-y-4 border border-foreground-950/15 bg-background-100 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading font-bold">{section.title_fr || `Section ${index + 1}`}</h3>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="border px-3 py-1 text-sm disabled:opacity-40" aria-label={`Monter la section ${index + 1}`}>↑</button>
                <button type="button" disabled={index === sections.length - 1} onClick={() => move(index, 1)} className="border px-3 py-1 text-sm disabled:opacity-40" aria-label={`Descendre la section ${index + 1}`}>↓</button>
                <button type="button" onClick={() => {
                  if (window.confirm('Retirer cette section ? La suppression prendra effet à l’enregistrement.')) {
                    setSections((current) => current.filter((item) => item.id !== section.id));
                    setNotice('');
                  }
                }} className="border border-accent-700 px-3 py-1 text-sm text-accent-700">Supprimer</button>
              </div>
            </div>
            <AboutInput id={`${section.id}-title-fr`} label="Titre français" value={section.title_fr} maxLength={300} onChange={(value) => update(section.id, { title_fr: value })} />
            <BodyEditor id={`${section.id}-body-fr`} label="Texte français" value={section.body_fr} onChange={(value) => update(section.id, { body_fr: value })} rows={8} allowPhotos={false} />
            <AboutInput id={`${section.id}-title-en`} label="Titre anglais (facultatif)" value={section.title_en} maxLength={300} onChange={(value) => update(section.id, { title_en: value })} />
            <BodyEditor id={`${section.id}-body-en`} label="Texte anglais (facultatif)" value={section.body_en} onChange={(value) => update(section.id, { body_en: value })} rows={8} lang="en" allowPhotos={false} />
          </section>
        ))}
        {sections.length === 0 && <p className="text-sm text-foreground-600">Aucune section pour le moment.</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={sections.length >= 100} onClick={() => {
            setSections((current) => [...current, { id: crypto.randomUUID(), title_fr: '', title_en: '', body_fr: '', body_en: '' }]);
            setNotice('');
          }} className="border border-foreground-950/20 px-4 py-2 text-sm disabled:opacity-40">Ajouter une section</button>
          <button type="button" onClick={() => void save()} className="bg-primary-800 px-4 py-2 text-sm font-bold text-background-50">{saving ? 'Enregistrement…' : 'Enregistrer les sections'}</button>
        </div>
      </fieldset>
    </div>
  );
}
