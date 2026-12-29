import { env } from './env.mjs';
/* Optional email through Resend. Plain text only, so nothing a visitor types can become markup. */
export const emailReady = () => Boolean(env('RESEND_API_KEY') && env('MAIL_FROM'));
export async function send({ to, subject, text, replyTo }) {
  if (!emailReady() || !to) return 'not-configured';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env('MAIL_FROM'), to: [to], subject: subject.replace(/[\r\n]+/g, ' '), text, ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) { console.error('Email provider returned', res.status); return 'failed'; }
    return 'sent';
  } catch (e) { console.error('Email send failed:', e.name); return 'failed'; }
}
