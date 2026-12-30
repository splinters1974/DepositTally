/* Readiness checker. Rules reviewed against official guidance on 29 December 2026. */
export const questions = [
  { id: 'type', q: 'What kind of group are you?', options: [['hotel', 'Hotel or accommodation'], ['pub', 'Pub or bar'], ['restaurant', 'Restaurant or café'], ['catering', 'Contract catering'], ['events', 'Events or entertainment'], ['leisure', 'Leisure'], ['wholesale', 'Wholesaler or distributor'], ['other', 'Something else']] },
  { id: 'size', q: 'How many sites do you run?', options: [['5', '2 to 5'], ['25', '6 to 25'], ['50', '26 to 50'], ['51', 'More than 50']] },
  { id: 'nations', q: 'Where are they?', hint: 'Choose all that apply.', multi: true, options: [['england', 'England'], ['scotland', 'Scotland'], ['wales', 'Wales'], ['ni', 'Northern Ireland']] },
  { id: 'volume', q: 'How many cans and plastic bottles does a typical site buy each month?', hint: 'Only count 150ml to 3 litre cans and PET bottles. Leave out glass, kegs and cartons.', options: [['low', 'Under 500'], ['mid', '500 to 2,500'], ['high', 'More than 2,500'], ['unknown', "We don’t know yet"]] },
  { id: 'suppliers', q: 'Have you talked to your drinks suppliers about how deposits will appear on invoices?', options: [['yes', 'Yes, with all of them'], ['some', 'With some of them'], ['no', 'Not yet']] },
  { id: 'service', q: 'Where are your drinks consumed?', options: [['onsite', 'On the premises'], ['takeaway', 'Taken away'], ['both', 'Both']] },
  { id: 'charging', q: 'Have you decided whether to charge customers the deposit on drinks they have on site?', options: [['no-charge', "Yes, we won’t charge it"], ['charge', "Yes, we’ll charge it"], ['undecided', 'Not decided'], ['na', "Doesn’t apply to us"]] },
  { id: 'systems', q: 'Can your till, stock and finance systems record a deposit separately from the drink?', options: [['yes', 'Yes, tested'], ['planned', 'Change is planned'], ['no', 'No'], ['unknown', 'Not sure']] },
  { id: 'collection', q: 'How will empty containers get back into the scheme?', options: [['efc', 'Exchange for Change collection'], ['return-point', "We’ll take them to a return point"], ['supplier', 'Supplier or wholesaler collection'], ['undecided', 'Not decided']] },
  { id: 'reconcile', q: 'Do you have a process for matching deposits paid to money received back?', options: [['yes', 'Yes, with a named owner'], ['partly', 'Partly, or a spreadsheet'], ['no', 'No']] },
];

const AREAS = ['Volumes', 'Suppliers', 'Charging', 'Systems', 'Collection', 'Reconciliation'];

export function assess(a) {
  const nations = a.nations || [];
  const has = (n) => nations.includes(n);
  const area = {}; const actions = []; const notes = [];
  const add = (areaName, priority, title, detail) => actions.push({ area: areaName, priority, title, detail });
  const takeaway = a.service !== 'onsite';
  const onsite = a.service !== 'takeaway';

  area.Volumes = a.volume === 'unknown' ? 'gap' : 'ready';
  if (a.volume === 'unknown') add('Volumes', 1, 'Count what you buy', 'Pull three months of purchases and count cans, steel and PET bottles from 150ml to 3 litres, by site. Everything else depends on this number.');

  area.Suppliers = a.suppliers === 'yes' ? 'ready' : a.suppliers === 'some' ? 'partly' : 'gap';
  if (a.suppliers !== 'yes') add('Suppliers', 1, 'Ask every supplier how deposits will show on invoices', 'Official guidance for wholesalers says the deposit does not have to be a separate invoice line. Ask for one anyway, by product and quantity, or you will struggle to check it.');

  if (a.type === 'wholesale') {
    area.Charging = 'ready';
    add('Charging', 1, 'Charge and pass on the deposit', 'Wholesalers must charge the deposit when supplying eligible containers to the next buyer. Keep an audit trail of deposits charged, credited and reconciled.');
  } else if (onsite && a.charging === 'undecided') {
    area.Charging = 'gap';
    add('Charging', 1, 'Decide whether to charge the deposit on site', 'If you charge it, the customer carries the cost and may take the container away. If you do not, you carry it until the empty container is returned. Decide it once for the group, with any exceptions agreed.');
  } else area.Charging = 'ready';
  if (a.type !== 'wholesale' && takeaway) add('Charging', 2, 'Set tills to charge the deposit on takeaway drinks', 'You must charge the deposit on eligible containers taken away, show it separately at the point of sale, and tell customers it is refundable and where to return the container.');
  if (a.type !== 'wholesale' && onsite && a.charging === 'no-charge') add('Charging', 2, 'Plan signs and container control', 'If you do not charge the deposit, tell customers so and ask them to leave empties behind. Every container that walks out takes 20p with it.');

  area.Systems = a.systems === 'yes' ? 'ready' : a.systems === 'planned' ? 'partly' : 'gap';
  if (a.systems !== 'yes') add('Systems', a.systems === 'planned' ? 2 : 1, 'Get deposits recorded separately', 'Agree how deposits will be coded in purchasing, stock, tills and the ledger. Test it on one supplier and one site before launch.');

  area.Collection = a.collection === 'undecided' ? 'gap' : 'ready';
  if (a.collection === 'undecided') add('Collection', 1, 'Choose a return route for each site', 'The options are collection by Exchange for Change, taking containers to a return point (not allowed in Scotland), or a supplier that offers to collect.');
  if (a.collection === 'return-point' && has('scotland')) { area.Collection = 'gap'; add('Collection', 1, 'Change the plan for your Scottish sites', 'Hospitality containers in Scotland cannot be taken to a local return point. They must be collected.'); }
  if (a.collection === 'efc') add('Collection', a.volume === 'low' ? 1 : 2, 'Check you can fill and store six bags', 'Each collection needs at least six full bags. Work out how long that takes at each site and where the bags will be locked away.');
  if (a.collection === 'supplier') add('Collection', 2, 'Get supplier collection confirmed in writing', 'Not every supplier will offer this. Ask what records you will get for each pick-up and who receives the money.');

  area.Reconciliation = a.reconcile === 'yes' ? 'ready' : a.reconcile === 'partly' ? 'partly' : 'gap';
  if (a.reconcile !== 'yes') add('Reconciliation', a.reconcile === 'no' ? 1 : 2, 'Name an owner at head office and a contact at each site', 'Match deposits paid, containers returned and money received every month, by site. Keep payments still on their way separate from real shortfalls.');
  if (Number(a.size) > 1) add('Reconciliation', 3, 'Use one method at every site', 'Agree the same categories and month-end cut-off everywhere, or you will not be able to compare sites.');

  add('Collection', 3, 'Register when the portal reopens', 'Exchange for Change says Phase 2 registration, which covers hospitality and wholesalers, opens in January 2027.');

  if (has('england') || has('ni')) notes.push({ nation: has('england') && has('ni') ? 'England and Northern Ireland' : has('england') ? 'England' : 'Northern Ireland', text: 'You can choose whether to charge the deposit on drinks served in their container for drinking on site. Takeaway drinks must carry it.' });
  if (has('scotland')) notes.push({ nation: 'Scotland', text: 'The option to charge customers for on-site drinks is still subject to parliamentary approval. Containers must be collected and cannot be taken to a return point.' });
  if (has('wales')) notes.push({ nation: 'Wales', text: 'Cans and PET bottles carry the same 20p deposit. Glass is part of the Welsh scheme but carries no deposit until 2031. Some Welsh details are still to be published.' });

  const list = AREAS.map((n) => ({ name: n, state: area[n] }));
  const ready = list.filter((x) => x.state === 'ready').length;
  const gaps = list.filter((x) => x.state === 'gap').length;
  const headline = gaps === 0 && ready === 6 ? 'You have the main decisions covered' : gaps <= 1 ? 'You are most of the way there' : gaps <= 3 ? 'You have a few decisions to make' : 'Start with the basics now';
  actions.sort((x, y) => x.priority - y.priority);
  return { areas: list, ready, gaps, headline, actions, notes };
}
