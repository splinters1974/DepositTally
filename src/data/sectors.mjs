/* Sector pages double as campaign landing pages. */
export const sectors = {
  hotels: {
    title: 'Deposit Return Scheme for hotel groups', desc: 'Minibars, free room water, conferences and bars: where hotels pay the 20p deposit under the Deposit Return Scheme, and where it can go missing.',
    h1: 'Free water still ties up 20p a bottle', lead: 'Hotels buy drinks for bars, minibars, bedrooms and events. Under the Deposit Return Scheme each route treats the deposit differently, and some have no customer to pass it on to.',
    where: [['Room water', "Free bottles still carry the supplier deposit. You only get it back if housekeeping collects the empty and it goes into the right bag."], ['Minibars', 'When a guest takes a sealed drink, official guidance treats it as an off-site sale. The deposit belongs on the bill, and in the restocking record.'], ['Conferences', 'Water given to delegates carries a deposit with no direct charge to recover it. One busy day can account for thousands of bottles.'], ['Bars and restaurants', "If staff pour a can into a glass, you keep the can and its 20p. If the guest gets the can, you may lose both."]],
    ask: ['Which department carries the deposit on free room water?', 'Can the property management system add a deposit to a minibar charge?', 'Who counts containers after an event, and where are they locked away?', 'Will each hotel decide its own approach, or will the group?'],
    example: { locations: 15, containers: 3000, borne: 100, unrecovered: 10 }, exampleNote: '15 hotels, each buying 3,000 eligible cans and bottles a month', src: ['hospitality', 'hospitalityPage'],
  },
  'pubs-and-restaurants': {
    title: 'Deposit Return Scheme for pubs and restaurants', desc: 'How the 20p deposit works for pub and restaurant groups: poured drinks, served cans, takeaway, and what to decide before October 2027.',
    h1: 'Poured, served or taken away. The deposit changes each time.', lead: 'For pub and restaurant groups, one can of cola could be three different transactions. Your tills, your staff and your month-end all need to agree on which.',
    where: [['Poured into a glass', "The customer never gets the container, so you must not charge the deposit. You recover it by returning the empty."], ['Served in the container, on site', 'You choose whether to charge. In Scotland that choice is still subject to parliamentary approval.'], ['Taken away', 'You must charge the deposit and show it separately at the point of sale.'], ['Behind the bar', 'Empties must be uncrushed with a readable barcode. A crushed can in the wrong bin is 20p gone.']],
    ask: ["How much of what you sell is cans and PET? Draught and glass don't carry the deposit, so many pubs will have less exposure than they fear.", 'Can your till tell on-site and takeaway sales apart?', 'Does each site have a dry, lockable place for at least six bags?', 'Do managed, tenanted and franchised sites need different rules?'],
    example: { locations: 25, containers: 1200, borne: 100, unrecovered: 10 }, exampleNote: '25 sites, each buying 1,200 eligible cans and bottles a month', src: ['hospitality', 'hospitalityPage', 'ukh'],
  },
  'leisure-and-entertainment': {
    title: 'Deposit Return Scheme for leisure and entertainment venues', desc: 'Peak-day volumes, bars, vending and events: how leisure and entertainment groups can prepare for the 20p container deposit.',
    h1: 'Your deposits arrive in a rush. So do your losses.', lead: 'Venues, stadiums and leisure sites sell most of their drinks in short bursts. Thousands of containers can leave your control in an evening, each one carrying a deposit you paid.',
    where: [['Event days', 'If the customer is handed the bottle, you may lose control of it. Official guidance says you can choose whether to charge the deposit for drinks consumed on site.'], ['Lids', 'Venues that remove bottle tops can still claim. The body must be uncrushed with a readable barcode.'], ['Several bars, several operators', 'Concessions and caterers may buy their own stock. Agree who paid the deposit and who gets it back before the bags are mixed.'], ['Free drinks', 'Hospitality packages, crew water and artist riders all carry a deposit with no customer charge.']],
    ask: ['Who owns the empties when a concession operates your bar?', 'How will you count containers when the clean-up is contracted out?', 'Would charging the deposit slow your queues more than it saves?', 'Is a voluntary return point worth the space and staff time?'],
    example: { locations: 8, containers: 9000, borne: 100, unrecovered: 15 }, exampleNote: '8 venues, each buying 9,000 eligible cans and bottles a month', src: ['events', 'hospitality'],
  },
  wholesalers: {
    title: 'Deposit Return Scheme for drinks wholesalers', desc: 'What wholesalers must charge under the Deposit Return Scheme, why hospitality customers will ask for deposit data, and how we could work together.',
    h1: "Your customers will ask what they've paid", lead: "Wholesalers must charge the 20p deposit and pass it on. You don't have to show it as a separate invoice line, but hospitality customers who can't see it can't check it, and they'll ring you.",
    where: [['Invoices', 'Official guidance asks for a clear audit trail of deposits charged, credited and reconciled, and for customers to know they have paid a deposit.'], ['Credit notes', 'Rejected deliveries, breakages and recalls all need the deposit reversed as well as the product.'], ['Mixed stock', 'For a while you may hold two versions of the same product, one inside the scheme and one outside it.'], ['Collections', "Some wholesalers may collect empties from customers, through arrangements with Exchange for Change's appointed partners. If you do, both sides need a record of what was handed over."]],
    ask: ['Can you send customers deposits by product and quantity, as data?', 'How will a customer know which version of a product they received?', 'Who answers deposit queries, and what will that cost you?', 'Would a shared view of deposits be worth offering to your larger accounts?'],
    src: ['wholesale', 'transition', 'gov'], partner: true,
  },
};
