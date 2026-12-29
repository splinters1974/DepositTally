/* Invented data for the product concept. Every total is derived, never typed in. */
const DEPOSIT = 0.2;
const raw = [
  { name: 'City hotel', bought: 5200, returned: 4524, transit: 520 },
  { name: 'Riverside pub', bought: 3100, returned: 2728, transit: 310 },
  { name: 'Station bar', bought: 2400, returned: 1872, transit: 192 },
  { name: 'Events hall', bought: 6800, returned: 5100, transit: 1020 },
  { name: 'Park café', bought: 1500, returned: 1365, transit: 105 },
  { name: 'Airport hotel', bought: 4600, returned: 4094, transit: 414 },
];
export const sites = raw.map((s) => {
  const gap = s.bought - s.returned - s.transit;
  return { ...s, gap, paid: s.bought * DEPOSIT, back: s.returned * DEPOSIT, pending: s.transit * DEPOSIT, unexplained: gap * DEPOSIT, rate: (s.returned / s.bought) * 100, gapRate: (gap / s.bought) * 100 };
});
const sum = (k) => sites.reduce((t, s) => t + s[k], 0);
export const totals = { paid: sum('paid'), back: sum('back'), pending: sum('pending'), unexplained: sum('unexplained') };
totals.rate = (totals.back / totals.paid) * 100;

export const suppliers = [
  { name: 'Wholesaler A', expected: 2360, invoiced: 2360 },
  { name: 'Wholesaler B', expected: 1580, invoiced: 1628 },
  { name: 'Direct brewery', expected: 732, invoiced: 732 },
].map((s) => ({ ...s, diff: s.invoiced - s.expected }));

export const months = [
  { m: 'Oct', rate: 61 }, { m: 'Nov', rate: 70 }, { m: 'Dec', rate: 74 },
  { m: 'Jan', rate: 79 }, { m: 'Feb', rate: 82 }, { m: 'Mar', rate: Math.round(totals.rate) },
];
export const exceptions = [
  { site: 'Events hall', what: 'Returns well below purchases after a two-day conference' },
  { site: 'Station bar', what: 'One collection with no matching payment' },
  { site: 'Wholesaler B', what: 'Deposit invoiced on 240 more containers than were delivered' },
];
