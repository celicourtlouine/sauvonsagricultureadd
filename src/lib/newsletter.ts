import { NEWSLETTER_FORM_URL } from '@/lib/platformServices';

export { NEWSLETTER_FORM_URL };

export type NewsletterResult = {
  ok: boolean;
  message: string;
};

type FormApiResponse = {
  code?: string;
  message?: string;
  meta?: { message?: string; detail?: string };
};

export async function subscribeToNewsletter(email: string): Promise<NewsletterResult> {
  const params = new URLSearchParams();
  params.append('email', email.trim());

  try {
    const response = await fetch(NEWSLETTER_FORM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const responseText = await response.text();
    let parsed: FormApiResponse | null = null;
    try {
      parsed = JSON.parse(responseText) as FormApiResponse;
    } catch {
      parsed = null;
    }
    const serverMsg = parsed?.meta?.message || parsed?.message || parsed?.meta?.detail || responseText;
    const ok = response.ok && parsed?.code === 'OK' && !/spam/i.test(serverMsg || '');
    return { ok, message: serverMsg || '' };
  } catch {
    return { ok: false, message: '' };
  }
}