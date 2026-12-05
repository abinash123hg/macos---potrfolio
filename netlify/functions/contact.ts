import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const OWNER_EMAIL = 'swainabinash839@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${OWNER_EMAIL}`;
const MAX_PER_DAY = 2;
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 12 * 1024;
const LIMITS = { name: 80, email: 254, subject: 120, message: 2000 };
const DEDUPE_WINDOW_MS = 15 * 60 * 1000;

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  },
  body: JSON.stringify(body)
});

// Netlify supplies this edge-derived client address. Do not trust
// X-Forwarded-For: callers can often choose that header themselves.
const clientIp = (headers: Record<string, string | undefined> = {}): string => {
  const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === 'x-nf-client-connection-ip');
  return entry?.[1]?.trim() || 'unknown';
};

// Header-injection guard: field values end up in mail headers/rows.
const singleLine = (value: string) => value.replace(/[\r\n]+/g, ' ');

const looksLikeMarkup = (value: string) =>
  /<\s*(script|iframe|object|embed|style|img|svg|html|body)\b|<\s*[a-z][^>]*>|javascript:|data:text\/html/i.test(value);

const linkCount = (value: string) => (value.match(/https?:\/\/|www\./gi) || []).length;

export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: { message: 'Method Not Allowed' } });

  const rawBody = typeof event.body === 'string' ? event.body : '';
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return json(413, { error: { message: 'Request body is too large.' } });
  }

  const contentType = Object.entries(event.headers || {})
    .find(([key]) => key.toLowerCase() === 'content-type')?.[1] || '';
  if (contentType && !contentType.toLowerCase().includes('application/json')) {
    return json(415, { error: { message: 'Content-Type must be application/json.' } });
  }

  let data: any;
  try {
    data = JSON.parse(rawBody || '{}');
  } catch {
    return json(400, { error: { message: 'Invalid request body.' } });
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return json(400, { error: { message: 'Invalid request body.' } });
  }

  const name = singleLine(typeof data.name === 'string' ? data.name.trim() : '');
  const email = singleLine(typeof data.email === 'string' ? data.email.trim() : '').toLowerCase();
  const subject = singleLine(typeof data.subject === 'string' ? data.subject.trim() : '');
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  const honeypot = typeof data.website === 'string' ? data.website.trim() : '';

  // Bots fill the hidden field; pretend success so they never retry.
  if (honeypot) return json(200, { success: true, message: 'Message delivered.' });

  if (name.length < 2) return json(400, { error: { message: 'Please enter your name.' } });
  if (name.length > LIMITS.name) return json(400, { error: { message: `Please keep your name under ${LIMITS.name} characters.` } });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: { message: 'Enter a valid reply email address.' } });
  if (email.length > LIMITS.email) return json(400, { error: { message: 'That email address is too long to be valid.' } });
  if (subject.length < 3) return json(400, { error: { message: 'Please add a subject.' } });
  if (subject.length > LIMITS.subject) return json(400, { error: { message: `Please keep the subject under ${LIMITS.subject} characters.` } });
  if (message.length < 10) return json(400, { error: { message: 'Please write at least 10 characters.' } });
  if (message.length > LIMITS.message) return json(400, { error: { message: `Please keep your message under ${LIMITS.message} characters.` } });

  if (looksLikeMarkup(name) || looksLikeMarkup(subject) || looksLikeMarkup(message)) {
    return json(400, { error: { message: 'Plain text only — please remove HTML or script markup.' } });
  }
  if (linkCount(subject) + linkCount(message) > 3) {
    return json(400, { error: { message: 'Too many links in the message. Please include at most three.' } });
  }

  const ip = clientIp(event.headers);

  const dedupeKey = createHash('sha256')
    .update(`${ip}|${email}|${subject.toLowerCase()}|${message.replace(/\s+/g, ' ')}`)
    .digest('hex');
  const dedupe = getStore('contact-dedupe');
  const now = Date.now();
  try {
    const previous = Number(await dedupe.get(dedupeKey, { type: 'text' }));
    if (Number.isFinite(previous) && now - previous < DEDUPE_WINDOW_MS) {
      return json(429, { error: { message: 'This exact message was already sent recently. Please wait a few minutes before sending it again.' } });
    }
  } catch {
    // Dedupe bookkeeping must never block a legitimate first send.
  }

  const store = getStore('contact-rate-limit');
  let stamps: number[] = [];
  try {
    stamps = JSON.parse((await store.get(ip, { type: 'text' })) || '[]');
    if (!Array.isArray(stamps)) stamps = [];
  } catch {
    stamps = [];
  }
  const recent = stamps.filter((t) => typeof t === 'number' && now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_DAY) {
    const waitHours = Math.ceil((WINDOW_MS - (now - recent[recent.length - 1])) / 3600000);
    return json(429, {
      error: {
        message: `Daily limit reached: ${MAX_PER_DAY} messages per 24 hours from one address. Try again in about ${waitHours} hour${waitHours === 1 ? '' : 's'}, or use the mailto fallback.`,
        retryAfterHours: waitHours
      }
    });
  }

  let relay: Response;
  try {
    relay = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name,
        email,
        message: `${message}\n\n---\nFrom: ${name} <${email}>\nSent from the portfolio site`,
        _subject: subject || 'Portfolio contact',
        _replyto: email,
        _template: 'table',
        _captcha: 'false'
      })
    });
  } catch {
    return json(502, { error: { message: 'The mail service could not be reached. Use the mailto fallback below.' } });
  }

  if (!relay.ok) {
    return json(502, { error: { message: 'The mail service rejected the message. Use the mailto fallback below.' } });
  }

  recent.push(now);
  try {
    await store.set(ip, JSON.stringify(recent.slice(-10)));
  } catch {
    // Same as above: bookkeeping only.
  }
  try {
    await dedupe.set(dedupeKey, String(now));
  } catch {
    // Same as above: bookkeeping only.
  }

  return json(200, { success: true, message: 'Message delivered.' });
};
