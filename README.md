# DepositTally

Phase 1 website: a public site, free tools, an early bird offer and a private owner dashboard. It tests whether hospitality groups want independent deposit reconciliation software for the UK Deposit Return Scheme (DRS). The subscription platform itself is **not** built here.

**Status: built and tested locally. Not yet deployed or launched.** Production builds are blocked until the launch items in [docs/launch-checklist.md](docs/launch-checklist.md) are done.

## Run it

Needs Node 22 or later.

```
npm install
npm run build
ADMIN_PASSWORD=any-14-characters-or-more npm run preview   # http://localhost:4321
npm test            # calculations, readiness rules, server and security tests
npm run test:e2e    # browser tests (needs Chrome; set CHROME_PATH if it isn't found)
```

`npm run preview` runs the real functions against local storage in `.local-data/`, which is never committed.

## How it's put together

| Part | Where | Notes |
| --- | --- | --- |
| Pages | `src/pages`, `src/layouts`, `src/components` | Astro, output as static HTML |
| Rules, sources, operator details | `src/data` | Change facts here, once |
| Prices, commitment lengths and the early bird discount | `src/lib/pricing.mjs` | One place. The pages, form, emails and dashboard all read it |
| Calculations | `src/lib/calc.mjs`, `readiness.mjs`, `leads.mjs` | No page code, so they can be tested and reused in Phase 2 |
| Forms and dashboard API | `netlify/functions`, `netlify/lib` | Netlify Functions |
| Lead storage | Netlify Blobs, `eu-central-1` | One record per email. Separate stores for live and preview |
| Excel template | `scripts/build_template.py` | Recalculate in LibreOffice or Excel after building |
| Photography | `public/img`, `scripts/build_images.py` | Cropped from the owner's originals, with separate phone crops. Other companies' logos are kept out of view |
| Logos and social images | `scripts/build_brand.py`, `scripts/render-brand.mjs`, `brand/` | Lettering is outlined |

### Security

- The dashboard password lives only in Netlify (`ADMIN_PASSWORD`). If it's missing or under 14 characters, the dashboard is locked.
- Sessions are signed, HttpOnly, Secure, SameSite=Strict cookies that last 8 hours. Changing the password signs everyone out.
- Every dashboard request is checked on the server. Lead data is never in the page source.
- Forms have server-side validation, an origin check, a honeypot, a minimum time and rate limits. A repeat email gives the same reply as a new one, so the form can't be used to find out who has registered.
- CSV exports neutralise spreadsheet formulas.
- Leads are deleted 12 months after their last change (`RETENTION_MONTHS`), by a weekly job that runs on the published site.

### Settings

See [.env.example](.env.example). Set values in Netlify, never in Git. Redeploy after changing them.

## Deploying

Netlify project: `deposittally`. It is protected by Netlify team login.

Each production deploy uses 15 Netlify credits from the allowance **shared with the owner's other sites**. Deploy previews are free. So: work on a branch, use previews, and merge to `main` rarely.

Once the repository is linked in Netlify (Project configuration > Build & deploy), pushes to a pull request create previews. `scripts/launch-check.mjs` runs before every build and blocks a public launch until the legal operator, live flag and dashboard password are in place.

## Maintenance

- **Monthly until launch:** recheck the sources in `src/data/site.mjs`, then update `reviewed`. Exchange for Change is due to publish more in early 2027.
- **Quarterly:** `npm outdated`, `npm audit`, then run both test suites.
- `npm audit` currently lists advisories in `svgo` and its parsers, which come with Astro. They run only at build time on our own files, and never on visitor input.

## Services and cost

See [docs/costs.md](docs/costs.md). More: [decisions](docs/decisions.md), [testing report](docs/testing-report.md), [campaign links](docs/campaign-links.md), [search demand](docs/search-demand.md), [Phase 2](docs/phase-2.md).
