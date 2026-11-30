const KEY = 'eatapp.pda.ticketFilter';
const KNOWN = new Set(['ALL', 'NEW', 'IN_PROGRESS', 'READY', 'COMPLETED']);

export function readTicketFilter() {
  const value = sessionStorage.getItem(KEY);
  return KNOWN.has(value) ? value : 'ALL';
}

export function writeTicketFilter(value) {
  sessionStorage.setItem(KEY, KNOWN.has(value) ? value : 'ALL');
}
