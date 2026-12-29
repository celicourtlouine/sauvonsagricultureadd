export interface EmailEnv {
  CLOUDFLARE_ACCOUNT_ID: string;
  CLOUDFLARE_EMAIL_API_TOKEN: string;
  CONTACT_FROM: string;
}

const RECIPIENT = 'herlest181@gmail.com';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function hasEmailConfig(env: EmailEnv): boolean {
  return (
    /^[0-9a-f]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || '') &&
    Boolean(env.CLOUDFLARE_EMAIL_API_TOKEN) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.CONTACT_FROM || '')
  );
}

export async function sendEmail(
  env: EmailEnv,
  message: {
    subject: string;
    text: string;
    replyTo?: string;
    attachments?: Array<{ content: string; filename: string; type: string; disposition: 'attachment' }>;
  },
): Promise<void> {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/email/sending/send`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.CLOUDFLARE_EMAIL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: [RECIPIENT],
        from: env.CONTACT_FROM,
        subject: message.subject,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        ...(message.attachments ? { attachments: message.attachments } : {}),
      }),
    },
  );
  const responseText = await response.text();
  let result: unknown = null;
  try {
    result = JSON.parse(responseText);
  } catch {
    result = null;
  }

  const payload = isRecord(result) ? result : null;
  const sendResult = payload && isRecord(payload.result) ? payload.result : null;
  const rejected = sendResult && (
    (Array.isArray(sendResult.permanent_bounces) && sendResult.permanent_bounces.length > 0) ||
    (Array.isArray(sendResult.suppressed_recipients) && sendResult.suppressed_recipients.length > 0)
  );
  if (!response.ok || payload?.success !== true || typeof sendResult?.message_id !== 'string' || rejected) {
    const providerErrors = Array.isArray(payload?.errors) ? payload.errors : [];
    const providerMessage = providerErrors
      .map((error) => (isRecord(error) && typeof error.message === 'string' ? error.message : ''))
      .filter(Boolean)
      .join('; ');
    throw new Error(`Cloudflare Email API HTTP ${response.status}: ${providerMessage || 'Réponse invalide.'}`);
  }
}
