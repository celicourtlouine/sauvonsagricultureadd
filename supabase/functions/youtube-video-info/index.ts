const CHANNEL_ID = 'UCzjU0NDzPfspYj5IoA4vjDw';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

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
  const value = (input || '').trim();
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

  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  return '';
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
      .map((chunk: string) => chunk.split('</entry>')[0])
      .find((chunk: string) => chunk.includes(`<yt:videoId>${youtubeId}</yt:videoId>`));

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

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => null);
    const sourceUrl = typeof body?.url === 'string' ? body.url : '';
    const youtubeId = extractYoutubeId(sourceUrl);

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
      // continue with the watch page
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

        if (!description) {
          description = readJsonString(html, 'shortDescription');
        }
        if (!title) {
          title = readMeta(html, 'property', 'og:title') || readMeta(html, 'name', 'title');
        }
      }
    } catch {
      // continue with the channel feed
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
      description: (description || '').slice(0, 2000),
      publishedAt: publishedAt || '',
      thumbnail,
    });
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error ? error.message : 'Erreur inconnue pendant la lecture YouTube.',
      },
      500,
    );
  }
});
