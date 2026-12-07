const CHANNEL_ID = 'UCzjU0NDzPfspYj5IoA4vjDw';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_IDS = 40;

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const json = (payload: unknown, status = 200): Response =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const normalizeDate = (value: string): string => {
  const match = (value || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
};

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

const readMeta = (html: string, attribute: string, name: string): string => {
  const pattern = new RegExp(`<meta[^>]+${attribute}="${name}"[^>]+content="([^"]*)"`, 'i');
  const reversed = new RegExp(`<meta[^>]+content="([^"]*)"[^>]+${attribute}="${name}"`, 'i');
  const match = html.match(pattern) || html.match(reversed);
  return match ? match[1] : '';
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

let feedCache: { at: number; dates: Record<string, string>; titles: Record<string, string> } | null = null;
const dateCache = new Map<string, { at: number; value: string }>();
const titleCache = new Map<string, { at: number; value: string }>();

const readFeed = async (): Promise<{
  dates: Record<string, string>;
  titles: Record<string, string>;
}> => {
  if (feedCache && Date.now() - feedCache.at < CACHE_TTL_MS) {
    return { dates: feedCache.dates, titles: feedCache.titles };
  }

  const dates: Record<string, string> = {};
  const titles: Record<string, string> = {};
  try {
    const response = await fetch(FEED_URL, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/atom+xml,application/xml,text/xml' },
    });
    if (response.ok) {
      const xml = await response.text();
      const entries = xml.split('<entry>').slice(1);
      entries.forEach((chunk) => {
        const block = chunk.split('</entry>')[0];
        const idMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
        if (!idMatch) return;
        const id = idMatch[1].trim();
        const publishedMatch = block.match(/<published>([^<]+)<\/published>/);
        const date = publishedMatch ? normalizeDate(publishedMatch[1]) : '';
        if (date) dates[id] = date;
        const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/);
        if (titleMatch) {
          const raw = titleMatch[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
          const title = decodeEntities(raw);
          if (title) titles[id] = title;
        }
      });
    }
  } catch {
    // fall back to the individual video pages
  }

  feedCache = { at: Date.now(), dates, titles };
  return { dates, titles };
};

const readOembedTitle = async (youtubeId: string): Promise<string> => {
  const cached = titleCache.get(youtubeId);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;

  let title = '';
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${youtubeId}`,
      )}&format=json`,
      { headers: { 'User-Agent': USER_AGENT } },
    );
    if (response.ok) {
      const payload = (await response.json()) as { title?: string };
      title = (payload.title || '').trim();
    }
  } catch {
    title = '';
  }

  titleCache.set(youtubeId, { at: Date.now(), value: title });
  return title;
};

const readWatchDate = async (youtubeId: string): Promise<string> => {
  const cached = dateCache.get(youtubeId);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;

  let date = '';
  try {
    const response = await fetch(
      `https://www.youtube.com/watch?v=${youtubeId}&hl=en&bpctr=9999999999&has_verified=1`,
      {
        headers: {
          'User-Agent': USER_AGENT,
          'Accept-Language': 'en-US,en;q=0.9',
          Cookie: 'CONSENT=YES+cb; SOCS=CAI',
        },
      },
    );
    if (response.ok) {
      const html = await response.text();
      date =
        normalizeDate(readJsonString(html, 'publishDate')) ||
        normalizeDate(readJsonString(html, 'uploadDate')) ||
        normalizeDate(readMeta(html, 'itemprop', 'datePublished')) ||
        normalizeDate(readMeta(html, 'property', 'article:published_time'));
    }
  } catch {
    date = '';
  }

  dateCache.set(youtubeId, { at: Date.now(), value: date });
  return date;
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => null);
    const rawIds: unknown = body?.ids;
    const ids = Array.isArray(rawIds)
      ? Array.from(
          new Set(
            rawIds
              .filter((value): value is string => typeof value === 'string')
              .map((value) => value.trim())
              .filter((value) => /^[A-Za-z0-9_-]{11}$/.test(value)),
          ),
        ).slice(0, MAX_IDS)
      : [];

    if (ids.length === 0) {
      return json({ dates: {}, titles: {}, fetchedAt: new Date().toISOString() });
    }

    const feed = await readFeed();
    const feedDates = feed.dates;
    const dates: Record<string, string> = {};
    const titles: Record<string, string> = {};
    const missingDates: string[] = [];

    ids.forEach((id) => {
      if (feedDates[id]) dates[id] = feedDates[id];
      else missingDates.push(id);
      if (feed.titles[id]) titles[id] = feed.titles[id];
    });

    const chunkSize = 4;
    for (let index = 0; index < missingDates.length; index += chunkSize) {
      const chunk = missingDates.slice(index, index + chunkSize);
      const resolved = await Promise.all(
        chunk.map(async (id) => ({ id, date: await readWatchDate(id) })),
      );
      resolved.forEach((entry) => {
        if (entry.date) dates[entry.id] = entry.date;
      });
    }

    const missingTitles = ids.filter((id) => !titles[id]);
    const titleChunkSize = 5;
    for (let index = 0; index < missingTitles.length; index += titleChunkSize) {
      const chunk = missingTitles.slice(index, index + titleChunkSize);
      const resolved = await Promise.all(
        chunk.map(async (id) => ({ id, title: await readOembedTitle(id) })),
      );
      resolved.forEach((entry) => {
        if (entry.title) titles[entry.id] = entry.title;
      });
    }

    return json({ dates, titles, fetchedAt: new Date().toISOString() });
  } catch (error) {
    return json(
      {
        dates: {},
        titles: {},
        error: error instanceof Error ? error.message : 'Erreur inconnue pendant la lecture YouTube.',
      },
      500,
    );
  }
});
