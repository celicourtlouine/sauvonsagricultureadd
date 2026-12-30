import type { D1Database, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const [pageResult, blocksResult, sectionsResult] = await Promise.all([
      context.env.DB.prepare('SELECT * FROM about_page WHERE id = 1').all(),
      context.env.DB.prepare(
        'SELECT * FROM about_blocks ORDER BY kind ASC, sort_order ASC',
      ).all(),
      context.env.DB.prepare('SELECT * FROM about_sections').all(),
    ]);

    return Response.json({
      page: pageResult.results?.[0] ?? null,
      blocks: blocksResult.results ?? [],
      sections: sectionsResult.results ?? [],
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Échec de lecture du contenu À propos dans D1', error);
    return Response.json({ error: 'Impossible de charger le contenu du site.' }, { status: 500 });
  }
};
