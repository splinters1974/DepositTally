const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const read = (k) => env[k] ?? (typeof process !== 'undefined' ? process.env[k] : undefined);

export const site = {
  name: 'DepositTally',
  strapline: 'Know what you’re owed. At every site.',
  url: (read('PUBLIC_SITE_URL') || 'https://deposittally.com').replace(/\/$/, ''),
  live: read('PUBLIC_SITE_LIVE') === 'true',
  gaId: read('PUBLIC_GA_ID') || '',
  reviewed: '29 December 2026',
  reviewedISO: '2026-12-29',
};

/* The legal operator and data controller. Public launch is blocked until every
   field is filled in with confirmed details (see scripts/launch-check.mjs). */
export const operator = {
  legalName: '',
  address: '',
  contactEmail: '',
  icoRegistration: '',
};
export const operatorConfirmed = Boolean(operator.legalName && operator.address && operator.contactEmail);

export const plans = [
  { id: 'essential', name: 'Essential', sites: '1 site', min: 1, max: 1, price: 29, from: false, fit: 'A single venue that wants a clear monthly position.' },
  { id: 'business', name: 'Business', sites: 'Up to 5 sites', min: 2, max: 5, price: 99, from: false, fit: 'A small group comparing a handful of venues.' },
  { id: 'professional', name: 'Professional', sites: 'Up to 25 sites', min: 6, max: 25, price: 249, from: false, fit: 'A regional group with a central finance team.' },
  { id: 'enterprise', name: 'Enterprise', sites: '26 sites or more', min: 26, max: Infinity, price: 499, from: true, fit: 'Larger estates with several suppliers and systems.' },
];
export const planFor = (n) => plans.find((p) => n >= p.min && n <= p.max) || plans[0];

export const sources = {
  hospitality: { title: 'Guidance for Hospitality', by: 'Exchange for Change', url: 'https://media.exchangeforchange.co.uk/assets/26750_Operations_Guidance_Hospitality_HR_1_1_1_3a1d973f82.pdf' },
  hospitalityPage: { title: 'Deposit Return Scheme for hospitality', by: 'Exchange for Change', url: 'https://exchangeforchange.co.uk/hospitality' },
  events: { title: 'Guidance for Events', by: 'Exchange for Change', url: 'https://media.exchangeforchange.co.uk/assets/27001_Events_Guidance_HR_4_new_868683b281.pdf' },
  wholesale: { title: 'Guidance for Wholesale', by: 'Exchange for Change', url: 'https://media.exchangeforchange.co.uk/assets/26943_Wholesaler_Guidance_HR_9_f87fe41720.pdf' },
  transition: { title: 'Update on transition arrangements (provisional), 30 September 2026', by: 'Exchange for Change', url: 'https://exchangeforchange.co.uk/news/deposit-return-scheme-update-on-transition-arrangements' },
  registration: { title: 'Registration is taking a pause', by: 'Exchange for Change', url: 'https://exchangeforchange.co.uk/registration-is-taking-a-pause' },
  gov: { title: 'Drinks producer and retailer responsibilities, updated 30 January 2025', by: 'Defra', url: 'https://www.gov.uk/guidance/deposit-return-scheme-drinks-producer-and-retailer-responsibilities' },
  vat: { title: 'VAT provisions for drink Deposit Return Schemes, 13 July 2026', by: 'HM Revenue & Customs', url: 'https://www.gov.uk/government/publications/vat-provisions-for-deposit-return-schemes-drs/vat-provisions-for-drink-deposit-return-schemes' },
  ukh: { title: 'DRS guidance for hospitality businesses, 27 August 2026', by: 'UKHospitality and the Wine and Spirit Trade Association', url: 'https://ukhospitality.org.uk/wp-content/uploads/2026/09/Deposit-Return-Scheme-DRS-Hospitality-Guidance-v.1.0.pdf' },
  commons: { title: 'Deposit return schemes, briefing CBP-10453', by: 'House of Commons Library', url: 'https://commonslibrary.parliament.uk/research-briefings/cbp-10453/' },
  regs: { title: 'Deposit Scheme for Drinks Containers (England and Northern Ireland) Regulations 2025', by: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/uksi/2025/67/made' },
  walesRegs: { title: 'Deposit Scheme for Drinks Containers (Wales) Regulations 2026', by: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/wsi/2026/103/contents/made' },
};
