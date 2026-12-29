import type { ReactNode } from 'react';
import type { GalleryPhoto } from '@/types/section';

export type RichBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'photo'; index: number };

const PHOTO_MARKER = /^\[\[\s*photo\s*:\s*(\d+)\s*\]\]$/i;
const INLINE_TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

/** Converts one stored block of text into a typed block. */
export function parseBlock(raw: string): RichBlock {
  const text = raw.trim();
  const photo = PHOTO_MARKER.exec(text.replace(/\s+/g, ''));
  if (photo) {
    const index = Number.parseInt(photo[1], 10);
    return { type: 'photo', index: Number.isFinite(index) && index > 0 ? index : 1 };
  }

  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length > 0 && lines.every((line) => /^>\s?/.test(line))) {
    return { type: 'quote', text: lines.map((line) => line.replace(/^>\s?/, '')).join(' ') };
  }

  if (lines.length > 0 && lines.every((line) => /^[-*]\s+/.test(line))) {
    return { type: 'list', items: lines.map((line) => line.replace(/^[-*]\s+/, '')) };
  }

  const heading = /^#{2,3}\s+(.*)$/.exec(text);
  if (heading) return { type: 'heading', text: heading[1].trim() };

  return { type: 'paragraph', text: lines.join(' ') };
}

/** Gallery photo numbers that are already placed inside the body. */
export function usedGalleryIndexes(blocks: string[]): Set<number> {
  const used = new Set<number>();
  blocks.forEach((block) => {
    const parsed = parseBlock(block);
    if (parsed.type === 'photo') used.add(parsed.index);
  });
  return used;
}

const safeHref = (href: string): string | null => {
  const value = href.trim();
  if (/^(https?:\/\/|mailto:)/i.test(value)) return value;
  return null;
};

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_TOKEN).filter((part) => part !== '');
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={key} className="font-extrabold text-foreground-950">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (/^\*[^*]+\*$/.test(part)) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = safeHref(link[2]);
      if (!href) return <span key={key}>{link[1]}</span>;
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-800"
        >
          {link[1]}
        </a>
      );
    }

    return <span key={key}>{part}</span>;
  });
}

interface ArticleBodyProps {
  blocks: string[];
  lang: 'fr' | 'en';
  gallery?: GalleryPhoto[];
  title?: string;
  className?: string;
  dropCap?: boolean;
}

/** Renders an article body with bold, italic, quotes, sub-headings and inline photos. */
export function ArticleBody({ blocks, lang, gallery = [], title = '', className, dropCap = true }: ArticleBodyProps) {
  let paragraphSeen = false;

  return (
    <div className={className ?? 'space-y-5 text-[16px] md:text-[17px] leading-[1.85] text-foreground-800 text-justify'}>
      {blocks.map((raw, index) => {
        const block = parseBlock(raw);
        const key = `block-${index}`;

        if (block.type === 'heading') {
          return (
            <h2
              key={key}
              className="mt-9 text-left font-heading text-xl font-extrabold leading-snug tracking-tight text-foreground-950 md:text-2xl"
            >
              {renderInline(block.text, key)}
            </h2>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={key}
              className="my-7 border-l-4 border-accent-500 bg-background-100/60 py-3 pl-5 pr-4 text-left font-heading text-lg italic leading-snug text-foreground-900 md:text-xl"
            >
              {renderInline(block.text, key)}
            </blockquote>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={key} className="my-5 space-y-2 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-${itemIndex}`} className="list-disc">
                  {renderInline(item, `${key}-${itemIndex}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'photo') {
          const photo = gallery[block.index - 1];
          if (!photo) {
            return (
              <div
                key={key}
                className="my-6 flex flex-col items-center justify-center gap-2 border border-dashed border-foreground-950/20 bg-background-100/50 py-10 text-foreground-400"
              >
                <span className="flex h-7 w-7 items-center justify-center text-2xl">
                  <i className="ri-image-line" />
                </span>
                <span className="font-label text-[10px] uppercase tracking-[0.14em]">
                  Photo {block.index}
                </span>
              </div>
            );
          }

          const caption = photo.caption[lang] || photo.caption.fr || title;
          const credit = photo.credit?.trim() ?? '';
          return (
            <figure key={key} className="my-7">
              <div className="aspect-[4/3] w-full overflow-hidden bg-background-100">
                <img
                  src={photo.src}
                  alt={caption}
                  title={caption}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-foreground-600">
                <span className="font-label text-[10px] font-bold text-accent-700">
                  {String(block.index).padStart(2, '0')}
                </span>
                <span className="min-w-0">
                  <span className="block">{caption}</span>
                  {credit && (
                    <span className="mt-1 block font-label text-[10px] uppercase tracking-[0.14em] text-foreground-400">
                      {credit}
                    </span>
                  )}
                </span>
              </figcaption>
            </figure>
          );
        }

        const isFirst = !paragraphSeen;
        paragraphSeen = true;

        return (
          <p
            key={key}
            className={
              isFirst && dropCap
                ? 'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-heading first-letter:text-5xl first-letter:font-extrabold first-letter:leading-[0.85]'
                : undefined
            }
          >
            {renderInline(block.text, key)}
          </p>
        );
      })}
    </div>
  );
}

export default ArticleBody;