interface Props {
  title: string;
  hint?: string;
  icon?: string;
  compact?: boolean;
}

/**
 * Placeholder used instead of demo content while a section has no published article.
 * It keeps the page rhythm so the layout is never broken.
 */
export default function FeedEmptyState({ title, hint, icon = 'ri-quill-pen-line', compact = false }: Props) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center border border-dashed border-foreground-950/15 bg-background-100/50 px-6 ${
        compact ? 'py-10 min-h-[210px]' : 'py-14 min-h-[290px]'
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-full bg-background-50 border border-foreground-950/10 text-primary-600 ${
          compact ? 'w-11 h-11 text-lg' : 'w-14 h-14 text-2xl'
        }`}
      >
        <i className={icon} />
      </span>
      <p className={`mt-4 font-heading font-bold text-foreground-950 ${compact ? 'text-base md:text-lg' : 'text-xl md:text-2xl'}`}>
        {title}
      </p>
      {hint && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground-500">{hint}</p>
      )}
    </div>
  );
}