import type { D1Database } from './_types';

export const RATE_WINDOW_SECONDS = 15 * 60;

export async function consumeLimit(db: D1Database, key: string, limit: number, now: number): Promise<boolean> {
  const { results } = await db.prepare(
    `INSERT INTO partnership_rate_limits (key, window_started_at, attempts)
     VALUES (?, ?, 1)
     ON CONFLICT(key) DO UPDATE SET
       window_started_at = CASE WHEN window_started_at <= ? THEN excluded.window_started_at ELSE window_started_at END,
       attempts = CASE WHEN window_started_at <= ? THEN 1 ELSE attempts + 1 END
     WHERE window_started_at <= ? OR attempts < ?
     RETURNING attempts`,
  ).bind(key, now, now - RATE_WINDOW_SECONDS, now - RATE_WINDOW_SECONDS, now - RATE_WINDOW_SECONDS, limit).all();
  return results.length === 1;
}

export async function rateLimitIpKey(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
