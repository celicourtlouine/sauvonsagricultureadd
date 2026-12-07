import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import LoginCard from './components/LoginCard';
import TeamCodeGate from './components/TeamCodeGate';
import PendingApproval from './components/PendingApproval';
import EditorsPanel from './components/EditorsPanel';
import ArticleList from './components/ArticleList';
import ArticleForm from './components/ArticleForm';
import VideoList from './components/VideoList';
import VideoForm from './components/VideoForm';
import AboutEditor from './components/about/AboutEditor';
import DonateEditor from './components/donate/DonateEditor';
import SiteIdentityEditor from './components/SiteIdentityEditor';
import { useEditorSession } from '@/hooks/useEditorSession';
import { deleteArticle, fetchEditorArticles, type DbArticle } from '@/lib/articles';
import { deleteVideo, fetchEditorVideos, type DbVideo } from '@/lib/videos';

type View = { mode: 'list' } | { mode: 'editor'; id?: string };
type PublishMode = 'articles' | 'reportages' | 'videos' | 'about' | 'donate' | 'site';

export default function RedactionPage() {
  const { session, profile, loading, isChief, isPending, signIn, signOut } = useEditorSession();
  const [articles, setArticles] = useState<DbArticle[]>([]);
  const [videos, setVideos] = useState<DbVideo[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [view, setView] = useState<View>({ mode: 'list' });
  const [unlocked, setUnlocked] = useState(false);
  const [searchParams] = useSearchParams();
  const requestedSection = searchParams.get('section');
  const [publishMode, setPublishMode] = useState<PublishMode>(
    requestedSection === 'reportages'
      ? 'reportages'
      : requestedSection === 'videos'
        ? 'videos'
        : requestedSection === 'about'
          ? 'about'
          : requestedSection === 'donate'
            ? 'donate'
            : requestedSection === 'site'
              ? 'site'
              : 'articles',
  );

  const userId = session?.user.id ?? '';

  const refresh = useCallback(async () => {
    if (!userId) return;
    setListLoading(true);
    setListError('');
    try {
      const [articleRows, videoRows] = await Promise.all([
        fetchEditorArticles(userId, isChief),
        fetchEditorVideos(userId, isChief),
      ]);
      setArticles(articleRows);
      setVideos(videoRows);
    } catch (caught) {
      setListError(caught instanceof Error ? caught.message : 'Impossible de charger vos contenus.');
    } finally {
      setListLoading(false);
    }
  }, [userId, isChief]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleDelete = async (id: string) => {
    try {
      await deleteArticle(id);
      await refresh();
    } catch (caught) {
      setListError(caught instanceof Error ? caught.message : 'Suppression impossible.');
    }
  };

  const handleDeleteVideo = async (id: string) => {
    try {
      await deleteVideo(id);
      await refresh();
    } catch (caught) {
      setListError(caught instanceof Error ? caught.message : 'Suppression impossible.');
    }
  };

  const roleLabel = isChief ? 'Chef de rédaction' : 'Rédacteur';

  const handleSignIn = async (email: string, password: string) => {
    await signIn(email, password);
    setUnlocked(true);
  };

  const handleSignOut = async () => {
    setUnlocked(false);
    await signOut();
  };

  return (
    <div className="flex min-h-screen flex-col bg-background-50 text-foreground-950">
      <Header />

      <main className="flex-1 px-4 py-10 md:px-8 md:py-14">
        <div className="mx-auto w-full max-w-6xl">
          <section className="border-b-2 border-foreground-950 pb-4 md:pb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-2 font-label text-[10px] font-extrabold uppercase tracking-[0.24em] text-accent-700">
                  <span className="h-2 w-2 bg-accent-500" />
                  Espace rédaction
                </span>
                <h1 className="mt-2 font-heading text-3xl font-extrabold uppercase leading-none tracking-tight md:text-4xl">
                  {publishMode === 'about'
                    ? 'Page À propos'
                    : publishMode === 'site'
                      ? 'Accroche du site'
                    : publishMode === 'donate'
                      ? 'Photos du bandeau de dons'
                      : publishMode === 'videos'
                      ? 'Publier une vidéo'
                      : publishMode === 'reportages'
                        ? 'Publier un photo-reportage'
                        : 'Publier un article'}
                </h1>
              </div>
              {session?.user && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right">
                    <p className="font-heading text-sm font-bold text-foreground-900">
                      {profile?.full_name || session.user.email}
                    </p>
                    <p className="font-label text-[9px] font-extrabold uppercase tracking-[0.16em] text-foreground-500">
                      {roleLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-accent-600 hover:text-accent-700 cursor-pointer"
                  >
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          </section>

          {loading ? (
            <div className="flex items-center gap-3 py-16 text-sm text-foreground-600">
              <span className="flex h-4 w-4 animate-spin items-center justify-center">
                <i className="ri-loader-4-line" />
              </span>
              Vérification de la session…
            </div>
          ) : !session ? (
            <div className="grid grid-cols-1 gap-10 py-10 lg:grid-cols-[1fr_380px] lg:items-start">
              <LoginCard onSignIn={handleSignIn} />
              <div className="border border-foreground-950/15 bg-background-100 p-6">
                <h2 className="font-heading text-base font-extrabold tracking-tight">
                  Comment fonctionne la publication
                </h2>
                <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-foreground-700">
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                      <i className="ri-check-line" />
                    </span>
                    Vous rédigez un article : titre, chapô, corps du texte, photo et rubrique.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                      <i className="ri-check-line" />
                    </span>
                    « Enregistrer le brouillon » garde le texte privé, visible seulement par vous.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                      <i className="ri-check-line" />
                    </span>
                    « Publier » met l’article en ligne immédiatement dans sa rubrique et sur la page d’accueil thématique.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                      <i className="ri-check-line" />
                    </span>
                    Le chef de rédaction voit et corrige tous les articles de l’équipe.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                      <i className="ri-check-line" />
                    </span>
                    Trois espaces séparés : les articles d’un côté, les photo-reportages de l’autre, et
                    les vidéos YouTube à part.
                  </li>
                </ul>
                <p className="mt-5 border-t border-foreground-950/10 pt-4 text-xs leading-relaxed text-foreground-500">
                  Aucune inscription publique : seuls les comptes créés par l’administrateur peuvent
                  entrer, et ils restent sans droit jusqu’à sa validation.
                </p>
              </div>
            </div>
          ) : !unlocked ? (
            <TeamCodeGate
              email={session.user.email ?? ''}
              onUnlock={() => setUnlocked(true)}
              onSignOut={() => void handleSignOut()}
            />
          ) : isPending ? (
            <PendingApproval email={session.user.email ?? ''} onSignOut={handleSignOut} />
          ) : view.mode === 'editor' ? (
            publishMode === 'videos' ? (
              <VideoForm
                videoId={view.id}
                profile={profile}
                onSaved={async () => {
                  await refresh();
                  setView({ mode: 'list' });
                }}
                onCancel={() => setView({ mode: 'list' })}
              />
            ) : (
              <ArticleForm
                articleId={view.id}
                initialSection={view.id ? undefined : publishMode === 'reportages' ? 'reportages' : undefined}
                mode={publishMode === 'reportages' ? 'reportages' : 'articles'}
                profile={profile}
                onSaved={async () => {
                  await refresh();
                  setView({ mode: 'list' });
                }}
                onCancel={() => setView({ mode: 'list' })}
              />
            )
          ) : (
            <div className="py-8">
              {isChief && <EditorsPanel currentUserId={userId} />}

              <div
                role="tablist"
                aria-label="Choisir l’espace de publication"
                className="mb-7 inline-flex flex-wrap items-center gap-1 rounded-full border border-foreground-950/15 bg-background-100 p-1"
              >
                {(
                  [
                    { key: 'articles', label: 'Articles', icon: 'ri-file-text-line' },
                    { key: 'reportages', label: 'Photo-reportages', icon: 'ri-camera-3-line' },
                    { key: 'videos', label: 'Vidéos', icon: 'ri-youtube-line' },
                    { key: 'about', label: 'Page À propos', icon: 'ri-information-line' },
                    { key: 'donate', label: 'Bandeau de dons', icon: 'ri-hand-heart-line' },
                    { key: 'site', label: 'Accroche du site', icon: 'ri-quote-text' },
                  ] as { key: PublishMode; label: string; icon: string }[]
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={publishMode === tab.key}
                    onClick={() => setPublishMode(tab.key)}
                    className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      publishMode === tab.key
                        ? 'bg-primary-800 text-background-50'
                        : 'text-foreground-600 hover:text-primary-700'
                    }`}
                  >
                    <span className="flex h-4 w-4 items-center justify-center">
                      <i className={tab.icon} />
                    </span>
                    {tab.label}
                  </button>
                ))}
              </div>

              {publishMode === 'about' ? (
                <AboutEditor />
              ) : publishMode === 'site' ? (
                <SiteIdentityEditor />
              ) : publishMode === 'donate' ? (
                <DonateEditor />
              ) : publishMode === 'videos' ? (
                <VideoList
                  videos={videos}
                  loading={listLoading}
                  error={listError}
                  isChief={isChief}
                  currentUserId={userId}
                  onNew={() => setView({ mode: 'editor' })}
                  onEdit={(id) => setView({ mode: 'editor', id })}
                  onDelete={(id) => void handleDeleteVideo(id)}
                  onRefresh={() => void refresh()}
                />
              ) : (
                <ArticleList
                  mode={publishMode === 'reportages' ? 'reportages' : 'articles'}
                  articles={articles.filter((article) =>
                    publishMode === 'reportages'
                      ? article.section === 'reportages'
                      : article.section !== 'reportages',
                  )}
                  loading={listLoading}
                  error={listError}
                  isChief={isChief}
                  currentUserId={userId}
                  onNew={() => setView({ mode: 'editor' })}
                  onEdit={(id) => setView({ mode: 'editor', id })}
                  onDelete={(id) => void handleDelete(id)}
                  onRefresh={() => void refresh()}
                />
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}