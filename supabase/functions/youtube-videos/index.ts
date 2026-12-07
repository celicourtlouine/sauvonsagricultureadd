const CHANNEL_ID = 'UCzjU0NDzPfspYj5IoA4vjDw';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CACHE_TTL_MS = 5 * 60 * 1000;

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

interface FeedVideo {
  youtubeId: string;
  title: string;
  publishedAt: string;
  description: string;
  thumbnail: string;
}

let cache: { at: number; videos: FeedVideo[] } | null = null;

const decodeEntities = (value: string): string =>
  value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();

const pick = (block: string, tag: string): string => {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  if (!match) return '';
  const raw = match[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
  return decodeEntities(raw);
};

const parseFeed = (xml: string): FeedVideo[] => {
  const entries = xml.split('<entry>').slice(1);
  const videos: FeedVideo[] = [];

  entries.forEach((chunk) => {
    const block = chunk.split('</entry>')[0];
    const youtubeId = pick(block, 'yt:videoId');
    if (!youtubeId) return;

    const mediaThumbnail = block.match(/<media:thumbnail[^>]*url="([^"]+)"/);
    const description = pick(block, 'media:description');

    videos.push({
      youtubeId,
      title: pick(block, 'title') || 'Nouvelle vidéo',
      publishedAt: pick(block, 'published'),
      description,
      thumbnail: mediaThumbnail ? mediaThumbnail[1] : `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    });
  });

  return videos.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
};

const json = (payload: unknown, status = 200): Response =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (!cache || Date.now() - cache.at > CACHE_TTL_MS) {
      const response = await fetch(FEED_URL, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AgriProfitelakayBot/1.0)',
          Accept: 'application/atom+xml,application/xml,text/xml',
        },
      });

      if (!response.ok) {
        throw new Error(`Flux YouTube indisponible (${response.status})`);
      }

      const xml = await response.text();
      const videos = parseFeed(xml);

      if (videos.length === 0) {
        throw new Error('Aucune vidéo trouvée dans le flux');
      }

      cache = { at: Date.now(), videos };
    }

    return json({ videos: cache.videos, fetchedAt: new Date(cache.at).toISOString() });
  } catch (error) {
    return json({
      videos: cache?.videos ?? [],
      fetchedAt: cache ? new Date(cache.at).toISOString() : null,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    });
  }
});
