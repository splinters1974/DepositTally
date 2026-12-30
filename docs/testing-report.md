# Testing report, 30 December 2026 (after the redesign)

Tested locally against the built site, using the real functions and a local copy of Netlify storage.

| Area | Result |
| --- | --- |
| Calculation, rules, server and security tests | 24 of 24 passed |
| Browser tests | 18 of 18 passed |
| Accessibility (axe, WCAG 2.2 AA and best practice), every page at 390px and 1366px | No issues found |
| Layout at 320, 390, 820 and 1366px, every page | No sideways scrolling or script errors |
| Lighthouse, 5 pages, mobile and desktop | Performance 98 to 100, accessibility and best practices 100. SEO 66 to 69 because staging is hidden from search. Measured before the early bird change |

## Checked by hand

- Exposure: 7 sites x 1,250 x 12 = 105,000 containers. x £0.20 = £21,000. x 60% = £12,600. x 4% = £504. Matches.
- Return: £240,000 x 2% = £4,800, less £249 x 12 = £2,988, leaves £1,812 (61%). Matches.
- Excel template: 4,569 formulas, no errors. Example rows agree with hand calculations.

## Forms and dashboard

- Zero, blank, text, negative and extreme values handled
- A failed or dropped submission keeps everything the visitor typed
- The confirmation page shows a success message only after a stored registration
- Test registrations were stored, read back, updated, exported and deleted
- All dashboard routes refuse access without a valid session, including with a forged cookie
- Analytics makes no request before consent, or after a refusal

## Not tested yet

- **Anything on Netlify itself.** The build environment couldn't reach Netlify's upload service, so nothing has been deployed. Repeat the form and dashboard checks on the first preview
- Signing in to the hosted dashboard (needs the owner's password)
- Real email delivery and real GA4 data
- Rate limits on Netlify itself
- Real iPhones and Android phones, Safari and Firefox. All tests used Chrome
- A screen reader used by a person
