export type NewsletterResult = {
  ok: boolean;
  message: string;
};

type NewsletterApiResponse = {
  success?: boolean;
  error?: string;
};

export async function subscribeToNewsletter(email: string): Promise<NewsletterResult> {
  try {
    const response = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() }),
    });

    let parsed: NewsletterApiResponse | null = null;
    try {
      parsed = (await response.json()) as NewsletterApiResponse;
    } catch {
      parsed = null;
    }

    return {
      ok: response.ok && parsed?.success === true,
      message: parsed?.error || '',
    };
  } catch {
    return { ok: false, message: '' };
  }
}