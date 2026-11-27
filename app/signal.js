// Deal math: every number on screen is computed here from the checked prices,
// never typed in by hand, so a card's % off always matches its two prices.
//
// Signal rule (also printed in the UI):
//   REAL DEAL  — 25% off or more AND the lowest price we observed for that
//                 product across the stores we checked.
//   DECENT     — 10-24% off, or 25%+ but another store we checked has it cheaper.
//   WEAK       — under 10% off.
// A product sold at one store only is "lowest observed" at that store by
// definition; the comparison section names the products we checked at two stores.

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const money = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Lowest observed sale price per cross-store group (a deal with no group is
// alone in its group, so it is its own lowest).
export function lowestByGroup(deals) {
  const lowest = new Map();
  for (const d of deals) {
    const key = d.group ?? d.id;
    if (!lowest.has(key) || d.price < lowest.get(key)) lowest.set(key, d.price);
  }
  return lowest;
}

export function signalOf(deal, lowest) {
  const pct = percentOff(deal);
  const key = deal.group ?? deal.id;
  const isLowest = deal.price <= lowest.get(key);
  if (pct >= 25 && isLowest) return 'real';
  if (pct < 10) return 'weak';
  return 'decent';
}

export const SIGNAL_LABEL = {
  real: 'REAL DEAL',
  decent: 'Decent',
  weak: 'Weak',
};

export const SIGNAL_RANK = { real: 0, decent: 1, weak: 2 };

export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
  return `${day} ${time} UTC`;
}
