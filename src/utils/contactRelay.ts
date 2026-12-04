export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ContactResult {
  ok: boolean;
  error?: string;
  rateLimited?: boolean;
}

// The mail provider and owner address live only in the Netlify function;
// the browser talks to our own relay so server-side validation, rate
// limiting and dedupe can never be bypassed.
export const sendContactMessage = async (
  payload: ContactPayload,
  signal?: AbortSignal
): Promise<ContactResult> => {
  let relay: Response;
  try {
    relay = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    return { ok: false, error: 'The mail service could not be reached. Please use the email fallback below.' };
  }

  const body = await relay.json().catch(() => ({}));
  if (relay.ok) return { ok: true };

  const message = typeof body?.error?.message === 'string' ? body.error.message : '';
  if (relay.status === 429) {
    return { ok: false, rateLimited: true, error: message || 'Too many messages from this address. Please try again later.' };
  }
  if (relay.status === 400) {
    return { ok: false, error: message || 'Please check the form and try again.' };
  }
  if (relay.status === 404) {
    return { ok: false, error: 'The mail service is not available on this preview host. Please use the email fallback below.' };
  }
  return { ok: false, error: message || 'The mail service could not be reached. Please use the email fallback below.' };
};
