import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { EDITOR_PATH } from '@/lib/editorRoute';

type Props = {
  isEditor: boolean;
  kind: 'article' | 'reportage';
};

export default function EditorPublishAction({ isEditor, kind }: Props) {
  const { t } = useLocale();
  if (!isEditor) return null;

  return (
    <div className="flex justify-center py-5">
      <Link
        to={kind === 'reportage' ? `${EDITOR_PATH}?section=reportages` : EDITOR_PATH}
        className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-500 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.18em] text-background-50 hover:bg-primary-600 transition-colors cursor-pointer"
      >
        {t(kind === 'reportage' ? 'section.photo.publish' : 'feed.write')} <i className="ri-arrow-right-line" />
      </Link>
    </div>
  );
}
