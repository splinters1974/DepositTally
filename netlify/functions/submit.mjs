import { randomUUID } from 'node:crypto';
import { json, sameOrigin, readJson } from '../lib/http.mjs';
import { leadStore, emailKey, update } from '../lib/store.mjs';
import { validateLead, validateContact, attribution } from '../lib/validate.mjs';
import { send } from '../lib/email.mjs';
import { env, isLive } from '../lib/env.mjs';
import { operatorConfirmed } from '../../src/data/site.mjs';

export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405, { allow: 'POST' });
  if (!sameOrigin(req)) return json({ error: 'This form can only be sent from our website.' }, 403);
  // Personal data must not be collected publicly until the data controller is named.
  if (isLive(context) && !operatorConfirmed) return json({ error: 'Registration is not open yet.' }, 503);

  const body = await readJson(req);
  if (!body) return json({ error: 'We could not read that form. Please try again.' }, 400);

  // Spam checks. Bots get an ordinary-looking error, and nothing is stored.
  const elapsed = Number(body.elapsed);
  if (body.website || !Number.isFinite(elapsed) || elapsed < 2500) {
    return json({ error: 'That was sent too quickly for us to accept. Wait a few seconds and send it again.' }, 422);
  }

  const kind = body.form === 'contact' ? 'contact' : body.form === 'waitlist' ? 'waitlist' : null;
  if (!kind) return json({ error: 'Unknown form.' }, 400);
  const { ok, errors, value } = kind === 'waitlist' ? validateLead(body) : validateContact(body);
  if (!ok) return json({ error: 'Check the highlighted answers.', fields: errors }, 422);

  const store = leadStore(context);
  const now = new Date().toISOString();
  try {
    if (kind === 'contact') {
      const id = randomUUID();
      await store.setJSON(`message/${id}`, { id, createdAt: now, ...value });
      context.waitUntil?.(send({ to: env('NOTIFY_TO'), subject: `DepositTally message from ${value.name}`, text: `${value.name} (${value.company || 'no company given'})\n${value.email}\n\n${value.message}`, replyTo: value.email }));
      return json({ ok: true });
    }

    const id = emailKey(value.email);
    const record = { id, createdAt: now, lastActivityAt: now, status: 'new', notes: '', repeats: 0, consentAt: now, consentText: 'early-access-v1', ...value, attribution: attribution(body.attribution) };
    const { modified } = await store.setJSON(`lead/${id}`, record, { onlyIfNew: true });
    if (!modified) {
      /* Same email again. Keep the first answers, count the repeat, and return the same
         reply, so the form never reveals who has already registered. */
      await update(store, `lead/${id}`, (r) => ({ ...r, repeats: (r.repeats || 0) + 1, lastRepeatAt: now }));
      return json({ ok: true });
    }
    const mail = async () => {
      await Promise.all([
        send({ to: env('NOTIFY_TO'), subject: `New DepositTally registration: ${value.company}`, text: `${value.firstName} ${value.lastName}${value.jobTitle ? ', ' + value.jobTitle : ''}\n${value.company}\n${value.email}\n${value.locations} locations\nPilot: ${value.pilot || 'not answered'}\nWould pay: ${value.wouldPay || 'not answered'}\n\nSee the owner dashboard for the full record.` }),
        send({ to: value.email, subject: "You’re on the DepositTally waiting list", text: `Hello ${value.firstName},\n\nThanks for registering ${value.company} for early access to DepositTally.\n\nThe platform is still in development. We’ll contact you when there is a pilot to join, or if we have a question about how your business handles deposits today.\n\nYou haven’t committed to anything, and you can ask us to delete your details at any time through ${new URL('/contact/', req.url).href}\n\nDepositTally` }),
      ]);
    };
    if (context.waitUntil) context.waitUntil(mail()); else await mail();
    return json({ ok: true });
  } catch (e) {
    console.error('Could not store submission:', e.name);
    return json({ error: "We couldn’t save your details. Nothing you typed has been lost. Please try again in a minute." }, 503);
  }
};
export const config = { path: '/api/submit', rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
