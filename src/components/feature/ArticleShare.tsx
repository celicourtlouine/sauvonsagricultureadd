import { useLocale } from '@/hooks/useLocale';

interface Props {
  title: string;
}

export default function ArticleShare({ title }: Props) {
  const { t } = useLocale();

  const currentUrl = () => window.location.href;

  const networks = [
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      icon: 'ri-whatsapp-line',
      href: () => `https://wa.me/?text=${encodeURIComponent(`${title} ${currentUrl()}`)}`,
    },
    {
      key: 'x',
      label: 'X',
      icon: 'ri-twitter-x-line',
      href: () => `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(currentUrl())}`,
    },
    {
      key: 'facebook',
      label: 'Facebook',
      icon: 'ri-facebook-fill',
      href: () => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl())}`,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      icon: 'ri-linkedin-fill',
      href: () => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl())}`,
    },
  ];

  return (
    <div className="mt-12 md:mt-16 flex flex-col items-center text-center gap-5">
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-foreground-950/20" />
        <span className="font-label text-[10px] font-extrabold uppercase tracking-[0.22em] text-foreground-600 whitespace-nowrap">
          {t('article.share')}
        </span>
        <span className="h-px w-8 bg-foreground-950/20" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {networks.map((network) => (
          <a
            key={network.key}
            href={network.href()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t('article.shareOn')} ${network.label}`}
            title={network.label}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-foreground-950/20 text-foreground-700 hover:bg-primary-800 hover:border-primary-800 hover:text-background-50 transition-colors cursor-pointer text-sm"
          >
            <i className={network.icon} />
          </a>
        ))}
      </div>
    </div>
  );
}