import { handleThumbnailError } from '@/lib/videos';

interface Props {
  image: string;
  title: string;
  date: string;
  duration: string;
  playLabel: string;
  onPlay: () => void;
}

export default function VideoCard({ image, title, date, duration, playLabel, onPlay }: Props) {
  const hasDuration = Boolean(duration) && duration !== '--:--';

  return (
    <button type="button" onClick={onPlay} className="group flex flex-col w-full text-left cursor-pointer">
      <div className="relative w-full aspect-video overflow-hidden bg-background-100">
        <img
          src={image}
          alt={title}
          title={title}
          onError={handleThumbnailError}
          className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700 ease-out"
        />
        <span className="absolute inset-0 bg-foreground-950/15 group-hover:bg-foreground-950/30 dark:bg-foreground-50/20 dark:group-hover:bg-foreground-50/30 transition-colors" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-background-50/92 text-primary-800 dark:bg-background-50/85 dark:text-primary-950 flex items-center justify-center text-xl md:text-2xl group-hover:bg-accent-500 group-hover:text-foreground-950 dark:group-hover:text-foreground-50 transition-colors">
            <i className="ri-play-fill" />
          </span>
        </span>
        <span className="absolute bottom-2 right-2 bg-foreground-950/85 text-background-50 dark:bg-foreground-50/85 dark:text-background-950 font-label text-[10px] px-1.5 py-0.5 flex items-center justify-center min-w-[34px] h-[18px]">
          {hasDuration ? duration : <i className="ri-loader-4-line animate-spin text-[11px]" />}
        </span>
        <span className="sr-only">{playLabel}</span>
      </div>
      <h3 className="mt-3 md:mt-4 font-heading font-semibold text-[17px] md:text-[20px] leading-[1.35] tracking-[-0.005em] truncate group-hover:text-primary-700 transition-colors" title={title}>
        {title}
      </h3>
      <span className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-[10px] uppercase tracking-[0.14em] text-foreground-500">
        <span className="whitespace-nowrap">{date}</span>
        {hasDuration && (
          <>
            <span aria-hidden="true" className="w-1 h-1 bg-foreground-400" />
            <span className="flex items-center gap-1 whitespace-nowrap">
              <i className="ri-time-line" /> {duration}
            </span>
          </>
        )}
      </span>
    </button>
  );
}