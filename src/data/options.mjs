export const SECTORS = [['hotels', 'Hotels and accommodation'], ['pubs', 'Pubs and bars'], ['restaurants', 'Restaurants and cafés'], ['catering', 'Contract catering'], ['leisure', 'Leisure'], ['entertainment', 'Entertainment venues'], ['events', 'Events'], ['wholesale', 'Drinks wholesale or distribution'], ['waste', 'Waste management'], ['retail', 'Retail'], ['other', 'Other']];
export const YESNO = [['yes', 'Yes'], ['possibly', 'Possibly'], ['no', 'No']];
export const BUDGETS = [['under-50', 'Under £50'], ['50-100', '£50 to £100'], ['100-250', '£100 to £250'], ['250-500', '£250 to £500'], ['500-plus', 'More than £500'], ['unsure', 'Unsure']];
export const INVOICES = [['data', 'As data (EDI, CSV or a system feed)'], ['pdf', 'As PDFs'], ['paper', 'On paper'], ['mixed', 'A mix'], ['unsure', 'Not sure']];
export const STATUSES = [['new', 'New'], ['qualified', 'Qualified'], ['contacted', 'Contacted'], ['discovery', 'Discovery meeting arranged'], ['pilot', 'Pilot interested'], ['willing', 'Willing to pay'], ['not-interested', 'Not interested']];
export const label = (list, id) => (list.find(([v]) => v === id) || [])[1] || '';
