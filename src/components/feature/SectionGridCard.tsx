import { Link } from 'react-router-dom';

interface Props {
  image: string;
  title: string;
  author?: string;
  excerpt?: string;
  date: string;
  readTime?: string;
  readMoreLabel: string;
  onClick?: () => void;
  to?: string;
}

export default function SectionGridCard({
  image,
  title,
  author,
  excerpt,
  date,
  readTime,
  readMoreLabel,
  onClick,
  to,
}: Props) {
  const inner = (
    <>
      <div className="w-full aspect-[16/9] overflow-hidden bg-foreground-900 dark:bg-background-200">
        <img
          src={image}
          alt={title}
          title={title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-700 ease-out"
        />
      </div>

      <div className="flex flex-col flex-1 px-3.5 pt-3 pb-3.5 md:px-4 md:pt-3.5 md:pb-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-[10px] font-bold uppercase tracking-[0.14em] leading-none">
          <span className="whitespace-nowrap text-accent-400 dark:text-accent-500">{date}</span>

          {readTime ? (
            <>
              <span aria-hidden="true" className="text-background-600 dark:text-foreground-400">
                ·
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap text-background-300 dark:text-foreground-400">
                <i className="ri-time-line text-[11px] leading-none" aria-hidden="true" />
                {readTime}
              </span>
            </>
          ) : null}
        </div>

        <h3 className="mt-1.5 font-heading font-bold text-[15.5px] md:text-[17px] leading-[1.3] line-clamp-2 text-background-50 dark:text-background-950">
          {title}
        </h3>

        {author ? (
          <p className="mt-1.5 text-xs font-semibold text-background-300 dark:text-foreground-400">
            {author}
          </p>
        ) : null}

        {excerpt ? (
          <p className="mt-1.5 text-[12.5px] leading-[1.55] line-clamp-2 text-background-300 dark:text-foreground-400">
            {excerpt}
          </p>
        ) : null}

        <span className="mt-auto pt-2.5 inline-flex items-center gap-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-accent-400 dark:text-accent-500 group-hover:gap-2.5 group-hover:text-background-50 dark:group-hover:text-background-950 transition-all">
          {readMoreLabel}
          <i className="ri-arrow-right-s-line text-[14px]" aria-hidden="true" />
        </span>
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="group flex flex-col h-full w-full text-left cursor-pointer bg-foreground-950 dark:bg-background-100 hover:bg-foreground-900 dark:hover:bg-background-200 transition-colors"
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left cursor-pointer flex flex-col h-full w-full bg-foreground-950 dark:bg-background-100 hover:bg-foreground-900 dark:hover:bg-background-200 transition-colors"
    >
      {inner}
    </button>
  );
}