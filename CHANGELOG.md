# Changelog

## 0.7.0 - 30 December 2026

- One pricing rule at every size: a first-site price, then a flat amount for each extra site. No more jumps between plans
- Site now aimed at high-volume groups, hotels and leisure first. New section on the homepage and pricing page says who it suits and who should use the free spreadsheet
- All six guides, the FAQs, sector pages, readiness checker and form rewritten for multi-site groups
- Single Site plan removed. Registration starts at 2 sites
- Dashboard and CSV show which registrations fit the target

## 0.6.0 - 30 December 2026

- Plans renamed: Single Site, Small Group, Large Group and Enterprise
- New payback calculator on its own page and on pricing. It works out the plan and price, and shows what each site has to recover to cover the cost
- Homepage shows the break-even beside the exposure figure. Payback added to the main menu
- Low-volume venues are pointed to the free spreadsheet

## 0.5.0 - 30 December 2026

- All 25 of the owner's new photos in use. The twelve originals replaced, thirteen added
- Photos added to the guides, both calculators, the readiness checker, the FAQs and each part of the sector pages
- Photo names, alt text and focal points now live in `src/data/photos.mjs`

## 0.4.2 - 30 December 2026

- Photos of plain cans and bottles removed. Labelled photos replace them, and the pub photo is cropped so its fridge is out of view

## 0.4.1 - 30 December 2026

- Six photos now show their drinks labels, at the owner's request
- Dark-background logo uses the colours in the owner's own version

## 0.4.0 - 30 December 2026

New brand, taken from the owner's logo.

- New logo everywhere: site, favicon, sharing image, LinkedIn banner and profile image
- Navy, teal and gold sampled from the logo replace the greens and brass
- One typeface, Google Sans Flex, chosen because its letters closely match the logo. Replaces Besley and Libre Franklin
- White header on inner pages, so the logo appears in its own colours. A light version is used on dark backgrounds
- Excel template recoloured to match

## 0.3.4 - 30 December 2026

- Fixed oversized headings on iPhones with larger text. Screen-based font formulas were being enlarged several times over, which also stretched the photo grid off the page
- Layouts reflow when text is enlarged. Tests now run at 100%, 135% and 170% text size

## 0.3.3 - 30 December 2026

- Pages held still left to right on iPhones. Hidden items no longer sit off the side of the screen, and the tests check for that

## 0.3.2 - 30 December 2026

- New compact layout for phones: smaller type, tighter spacing, no sideways swiping. Pages are roughly a quarter to two fifths shorter
- Prices, site results and quiz answers sit side by side on phones
- Shorter footer. Repeated photos and buttons dropped on phones only

## 0.3.1 - 30 December 2026

- Professional now covers 10 sites, with a small charge for each extra site up to 25. The form, emails and dashboard use the new prices

## 0.3.0 - 30 December 2026

Early bird offer.

- Visitors reserve a price before launch: three plans, each monthly or for 6, 12 or 24 months
- Pricing page, homepage and form show the early bird price beside the live price
- The server works out and stores the price each person was shown
- Dashboard shows commitment lengths, plans, who would subscribe and the value of those commitments
- Pilot page and pilot questions removed. The old address redirects to pricing
- Copy rewritten on every page, with an automated check for common AI phrasing

## 0.2.0 - 30 December 2026

Full redesign.

- New typefaces: Besley for headings, Libre Franklin for text. Brass replaces lime as the accent, taken from the photography
- Owner's photography across the site, with separate crops for phones
- Homepage exposure sum is now a sentence you can edit
- Phones: full-screen menu, action bar, running total on the calculators, swipeable venue photos, tables that restack
- Rebuilt logo, sharing image and LinkedIn banner
- Copy tightened. "Every eligible can" softened where some containers are exempt

## 0.1.0 - 29 December 2026

First complete version. Tested locally, not yet deployed.

- 26 public pages: homepage, product, sector, pricing, legal, FAQ and six guides
- Exposure calculator, return calculator, readiness checker and Excel reconciliation template
- Waiting list and contact forms with secure storage and campaign tracking
- Owner dashboard with statuses, notes, search, CSV export and deletion
- Consent-based Google Analytics, off until a measurement ID is added
- Logo set, favicon, sharing image, LinkedIn banner and profile image
- Launch gate that blocks public release until legal details are confirmed
