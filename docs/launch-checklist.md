# Launch checklist

## Must do

- [ ] Trademark check on "DepositTally". Tally Solutions sells accounting software under the Tally name, so take proper advice
- [ ] Register deposittally.com ($11.81 a year at Porkbun on 29 December 2026)
- [ ] Decide the legal operator. Fill in `operator` in `src/data/site.mjs`
- [ ] Check whether an ICO data protection fee is due, and add the registration number
- [ ] Have the privacy notice and terms reviewed
- [ ] Confirm outside business interests are allowed under your employment contract
- [ ] In Netlify, set `ADMIN_PASSWORD` (14 characters or more, mark it as secret)
- [ ] Link the GitHub repository to the Netlify project: Project configuration > Build & deploy > Link repository, choose `splinters1974/deposittally`, production branch `main`. Then open a pull request from `phase-1` to `main` to get a free private preview. Don't merge it until launch

## Should do

- [ ] Set up email: Resend account, verify the domain, then set `RESEND_API_KEY`, `MAIL_FROM` and `NOTIFY_TO`
- [ ] Create a GA4 property and set `PUBLIC_GA_ID`. Mark `waitlist_submit` as the key event. Mark `contact_submit` too if useful. `offer_term_view` shows which commitment lengths people try
- [ ] Set up a mailbox or forward on the domain

## Go live

- [ ] Remove `PRIVATE_STAGING`, set `PUBLIC_SITE_LIVE=true`, turn off Netlify team login for the project
- [ ] Merge to `main`, add the domain in Netlify, point Porkbun DNS at it, confirm HTTPS
- [ ] Send one real registration, find it in the dashboard, then delete it
- [ ] Verify the domain in Search Console, submit `/sitemap-index.xml` and request indexing
- [ ] Recheck every rule against Exchange for Change, and update the review date

## The early bird offer

- [ ] Confirm the prices, the 25% discount and the terms in `src/lib/pricing.mjs`
- [ ] When DepositTally opens, charge the live prices shown. If they never go up, the saving advertised was misleading
- [ ] Email everyone who registered, and keep their price open for 30 days
- [ ] Decide what happens to 6, 12 and 24 month subscribers if the scheme is delayed
