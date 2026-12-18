import type { D1Database } from './_types';

export async function activateNewsletterSubscription(db: D1Database, email: string): Promise<void> {
  await db.prepare(
    `INSERT INTO newsletter_subscriptions (id, email, status, frequency, interests)
     VALUES (?, ?, 'active', 'weekly', '[]')
     ON CONFLICT(email) DO UPDATE SET status = 'active', unsubscribed_at = NULL`,
  ).bind(crypto.randomUUID(), email.trim().toLowerCase()).run();
}
