import { randomUUID } from 'node:crypto';
import { json, sameOrigin, readJson } from '../lib/http.mjs';
import { leadStore, emailKey, update } from '../lib/store.mjs';
import { validateLead, validateContact, attribution } from '../lib/validate.mjs';
import { send } from '../lib/email.mjs';
import { quote, OFFER } from '../../src/lib/pricing.mjs';
import { money } from '../../src/lib/calc.mjs';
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
    // The price is worked out here, never taken from the browser, because we have to honour it.
    const q = quote(value.locations, value.term);
    const priced = q.custom ? `${q.tierName}, ${q.months} months: to be quoted, with the early bird discount` : `${q.tierName}, ${q.months === 1 ? 'month by month' : q.months + ' months'}: ${money(q.monthly)} a month before VAT (live price ${money(q.live)})`;
    const record = { id, createdAt: now, lastActivityAt: now, status: 'new', notes: '', repeats: 0, consentAt: now, consentText: 'early-bird-v1', ...value, offer: OFFER, quote: q, attribution: attribution(body.attribution) };
    const { modified } = await store.setJSON(`lead/${id}`, record, { onlyIfNew: true });
    if (!modified) {
      /* Same email again. Keep the first answers, count the repeat, and return the same
         reply, so the form never reveals who has already registered. */
      await update(store, `lead/${id}`, (r) => ({ ...r, repeats: (r.repeats || 0) + 1, lastRepeatAt: now }));
      return json({ ok: true });
    }
    const mail = async () => {
      await Promise.all([
        send({ to: env('NOTIFY_TO'), subject: `New DepositTally registration: ${value.company}`, text: `${value.firstName} ${value.lastName}${value.jobTitle ? ', ' + value.jobTitle : ''}\n${value.company}\n${value.email}\n${value.locations} locations\n${priced}\nWould subscribe: ${value.wouldPay || 'not answered'}\n\nSee the owner dashboard for the full record.` }),
        send({ to: value.email, subject: 'Your DepositTally early bird price', text: `Hello ${value.firstName},\n\nThanks for registering ${value.company}. This is the early bird price we're holding for you:\n\n${priced}\n\nWe'll email you when DepositTally opens, which we plan to do before the Deposit Return Scheme starts on 1 October 2027. You can take up the price then, or leave it. There's nothing to pay now and you haven't committed to anything.\n\nThe early bird price lasts for your first commitment and then moves to the live price. The full terms are at ${new URL('/terms/', req.url).href}\n\nTo change or delete your details, use ${new URL('/contact/', req.url).href}\n\nDepositTally` }),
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
