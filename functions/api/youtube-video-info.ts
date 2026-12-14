import type { PagesFunction } from '../_types';

const CHANNEL_ID = 'UCzjU0NDzPfspYj5IoA4vjDw';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const json = (payload: unknown, status = 200): Response =>
  Response.json(payload, { status });

const decodeEntities = (value: string): string =>
  value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();

const extractYoutubeId = (input: string): string => {
  const value = input.trim();
  if (!value) return '';

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }

  return /^[A-Za-z0-9_-]{11}$/.test(value) ? value : '';
};

const pickFeedField = (block: string, tag: string): string => {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  if (!match) return '';
  const raw = match[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
  return decodeEntities(raw);
};

const fromChannelFeed = async (
  youtubeId: string,
): Promise<{ title: string; description: string; publishedAt: string } | null> => {
  try {
    const response = await fetch(FEED_URL, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/atom+xml,application/xml,text/xml' },
    });
    if (!response.ok) return null;

    const xml = await response.text();
    const entries = xml.split('<entry>').slice(1);
    const block = entries
      .map((chunk) => chunk.split('</entry>')[0])
      .find((chunk) => chunk.includes(`<yt:videoId>${youtubeId}</yt:videoId>`));

    if (!block) return null;

    return {
      title: pickFeedField(block, 'title'),
      description: pickFeedField(block, 'media:description'),
      publishedAt: pickFeedField(block, 'published'),
    };
  } catch {
    return null;
  }
};

const readMeta = (html: string, attribute: string, name: string): string => {
  const pattern = new RegExp(`<meta[^>]+${attribute}="${name}"[^>]+content="([^"]*)"`, 'i');
  const reversed = new RegExp(`<meta[^>]+content="([^"]*)"[^>]+${attribute}="${name}"`, 'i');
  const match = html.match(pattern) || html.match(reversed);
  return match ? decodeEntities(match[1]) : '';
};

const readJsonString = (html: string, key: string): string => {
  const pattern = new RegExp(`"${key}":"((?:[^"\\\\]|\\\\.)*)"`);
  const match = html.match(pattern);
  if (!match) return '';
  try {
    return JSON.parse(`"${match[1]}"`).trim();
  } catch {
    return match[1].trim();
  }
};

export const onRequestPost: PagesFunction<Record<string, never>> = async (context) => {
  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: 'Corps JSON invalide.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json({ error: 'Lien YouTube invalide.' }, 400);
  }

  const sourceUrl = (body as { url?: unknown }).url;
  const youtubeId = typeof sourceUrl === 'string' ? extractYoutubeId(sourceUrl) : '';
  if (!youtubeId) {
    return json(
      { error: 'Lien YouTube invalide. Collez une adresse de type https://youtu.be/xxxxxxxxxxx.' },
      400,
    );
  }

  const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
  let title = '';
  let description = '';
  let publishedAt = '';
  let thumbnail = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;

  try {
    const oembedResponse = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      { headers: { 'User-Agent': USER_AGENT } },
    );
    if (oembedResponse.ok) {
      const oembed = (await oembedResponse.json()) as {
        title?: string;
        thumbnail_url?: string;
      };
      if (oembed.title) title = oembed.title.trim();
      if (oembed.thumbnail_url) thumbnail = oembed.thumbnail_url;
    }
  } catch {
    // Continue with the watch page.
  }

  try {
    const pageResponse = await fetch(
      `https://www.youtube.com/watch?v=${youtubeId}&hl=en&bpctr=9999999999&has_verified=1`,
      {
        headers: {
          'User-Agent': USER_AGENT,
          'Accept-Language': 'en-US,en;q=0.9',
          Cookie: 'CONSENT=YES+cb; SOCS=CAI',
        },
      },
    );

    if (pageResponse.ok) {
      const html = await pageResponse.text();
      publishedAt =
        readJsonString(html, 'publishDate') ||
        readJsonString(html, 'uploadDate') ||
        readMeta(html, 'itemprop', 'datePublished') ||
        readMeta(html, 'property', 'article:published_time');

      if (!description) description = readJsonString(html, 'shortDescription');
      if (!title) title = readMeta(html, 'property', 'og:title') || readMeta(html, 'name', 'title');
    }
  } catch {
    // Continue with the channel feed.
  }

  if (!title || !publishedAt || !description) {
    const feed = await fromChannelFeed(youtubeId);
    if (feed) {
      if (!title) title = feed.title;
      if (!description) description = feed.description;
      if (!publishedAt) publishedAt = feed.publishedAt;
    }
  }

  if (!title) {
    return json(
      {
        error:
          'Impossible de lire les informations de cette vidéo. Vérifiez que le lien est public, puis réessayez.',
      },
      422,
    );
  }

  return json({
    youtubeId,
    youtubeUrl: watchUrl,
    title,
    description: description.slice(0, 2000),
    publishedAt,
    thumbnail,
  });
};
