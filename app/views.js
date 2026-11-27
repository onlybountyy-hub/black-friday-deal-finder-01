// HTML for the deal finder pages, built from the checked deal data. Every value
// is escaped before it goes into the page. A card always shows all six facts:
// product, store, sale price, usual price, discount, and check time — plus the
// signal badge, the store link, and the source domain. No card is ever rendered
// with a missing field.

import { CHECKED_LABEL, deals } from './data.js';
import { checkedLabel, lowestByGroup, money, percentOff, signalOf, SIGNAL_LABEL, SIGNAL_RANK } from './signal.js';

export const CATEGORIES = [...new Set(deals.map((d) => d.category))];
export const STORES = [...new Set(deals.map((d) => d.store))];
export const LOWEST = lowestByGroup(deals);

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const storeClass = (s) => (s === 'Target' ? 'store-target' : 'store-bh');

export function signalBadge(d) {
  const s = signalOf(d, LOWEST);
  return `<span class="signal signal-${s}">${SIGNAL_LABEL[s]}</span>`;
}

export function card(d) {
  const pct = percentOff(d);
  const from = d.fromPrice ? 'from ' : '';
  return `<article class="card">
  <div class="card-top"><span class="store ${storeClass(d.store)}">${escape(d.store)}</span>${signalBadge(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="cat">${escape(d.category)}</p>
  <p class="price">${from}<strong>${money(d.price)}</strong> <s>${money(d.was)}</s> <b class="off">-${pct}%</b></p>
  <p class="meta">✔ checked ${checkedLabel(d.checked)} · source: ${escape(d.source)}</p>
  <p class="cta"><a href="${escape(d.url)}" target="_blank" rel="noopener">View deal at ${escape(d.store)} →</a></p>
</article>`;
}

export function sortDeals(list, sort) {
  const rows = [...list];
  if (sort === 'discount') return rows.sort((a, b) => percentOff(b) - percentOff(a));
  if (sort === 'price') return rows.sort((a, b) => a.price - b.price);
  if (sort === 'newest') return rows.sort((a, b) => b.checked.localeCompare(a.checked));
  // Best deal (default): signal first, then biggest discount, then lowest price.
  return rows.sort(
    (a, b) =>
      SIGNAL_RANK[signalOf(a, LOWEST)] - SIGNAL_RANK[signalOf(b, LOWEST)] ||
      percentOff(b) - percentOff(a) ||
      a.price - b.price,
  );
}

export function filterDeals({ query = '', category = 'All', store = 'All', minOff = 0 }) {
  const q = query.trim().toLowerCase();
  return deals.filter(
    (d) =>
      (category === 'All' || d.category === category) &&
      (store === 'All' || d.store === store) &&
      percentOff(d) >= minOff &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
}

export function listPage(state) {
  const shown = sortDeals(filterDeals(state), state.sort);
  const realCount = deals.filter((d) => signalOf(d, LOWEST) === 'real').length;
  const chips = ['All', ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? ' active' : ''}" data-cat="${escape(c)}">${escape(c)}</button>`,
    )
    .join('');
  const storeOptions = ['All', ...STORES]
    .map((s) => `<option${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('');
  const discountOptions = [
    [0, 'Any discount'],
    [10, '10% off or more'],
    [25, '25% off or more'],
    [40, '40% off or more'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.minOff === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  return `<section class="hero">
  <h1>Black Friday Deal Finder</h1>
  <p class="sub">${deals.length} deals · ${realCount} real deals · checked ${CHECKED_LABEL} · 2 stores</p>
  <p class="rule">Real deal = 25% off or more AND the lowest price we found across the stores we checked. Every price was read on the store's own page on 27 Nov 2026 — no roundup prices, no guesses.</p>
</section>
<section class="controls">
  <label class="search">Search <input type="search" id="q" value="${escape(state.query)}" placeholder="Try: airpods, dyson, lego…"></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minoff">${discountOptions}</select></label>
  <label>Sort <select id="sort">
    <option value="best"${state.sort === 'best' ? ' selected' : ''}>Best deal</option>
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="newest"${state.sort === 'newest' ? ' selected' : ''}>Newest check</option>
  </select></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
</section>
<p class="count">${shown.length} of ${deals.length} deals</p>
<p class="compare-link"><a href="#/compare">⚖ Compare the same product at 2 stores →</a></p>
<div class="grid">${shown.map(card).join('') || '<p class="empty">No deal matches. Try a different search or filter.</p>'}</div>`;
}

// Same product at two stores, side by side, with the winner marked.
export function comparePage() {
  const groups = [...new Set(deals.filter((d) => d.group).map((d) => d.group))];
  const blocks = groups
    .map((g) => {
      const rows = deals.filter((d) => d.group === g).sort((a, b) => a.price - b.price);
      const best = rows[0];
      const title = rows[0].title.replace(/ \([^)]*\)$/, '');
      const cells = rows
        .map(
          (d) => `<div class="cmp-cell${d === best ? ' winner' : ''}">
  <p><span class="store ${storeClass(d.store)}">${escape(d.store)}</span>${d === best ? ' <b class="win">★ lowest</b>' : ''}</p>
  <p class="price"><strong>${money(d.price)}</strong> <s>${money(d.was)}</s> <b class="off">-${percentOff(d)}%</b> ${signalBadge(d)}</p>
  <p class="meta">✔ checked ${checkedLabel(d.checked)} · ${escape(d.source)}</p>
  <p class="cta"><a href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} →</a></p>
</div>`,
        )
        .join('');
      return `<section class="cmp"><h2>${escape(title)}</h2><div class="cmp-row">${cells}</div>
<p class="save">Lowest: <strong>${money(best.price)}</strong> at ${escape(best.store)} — saves ${money(rows[rows.length - 1].price - best.price)} vs the other store.</p></section>`;
    })
    .join('');
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>Same product, two stores</h1>
<p class="sub">4 products we checked at both Target and B&amp;H Photo on 27 Nov 2026. The lowest observed price wins — that is what makes a deal "real" here.</p>
${blocks}
<p class="note">All other products were checked at one store only, so their "lowest observed" is that store's own price. We checked Best Buy, Walmart and Amazon too, but their pages blocked our checks on 27 Nov — those stores are not listed rather than guessed.</p>`;
}

export function detailPage(d) {
  const pct = percentOff(d);
  const same = d.group ? deals.filter((x) => x.group === d.group && x.id !== d.id) : [];
  const compare = same
    .map(
      (x) => `<li>${escape(x.store)}: <strong>${money(x.price)}</strong> (was ${money(x.was)}, -${percentOff(x)}%) — ${signalBadge(x)} <a href="${escape(x.url)}" target="_blank" rel="noopener">view →</a></li>`,
    )
    .join('');
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p><span class="store ${storeClass(d.store)}">${escape(d.store)}</span> ${signalBadge(d)}</p>
  <h1>${escape(d.title)}</h1>
  <p class="cat">${escape(d.category)}</p>
  <p class="price big">${d.fromPrice ? 'from ' : ''}<strong>${money(d.price)}</strong> <s>${money(d.was)}</s> <b class="off">-${pct}% off</b></p>
  <p class="save-line">You save ${money(d.was - d.price)} vs the usual price.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${money(d.price)}${d.fromPrice ? ' (lowest color/config the store shows)' : ''}</dd>
    <dt>Usual price</dt><dd>${money(d.was)} (the store's own "reg" price)</dd>
    <dt>Discount</dt><dd>-${pct}% — computed from the two prices above</dd>
    <dt>Checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Source</dt><dd>${escape(d.source)} — read on the store's own page</dd>
  </dl>
  ${compare ? `<h2>Same product elsewhere</h2><ul>${compare}</ul>` : '<p>This product was checked at one store only.</p>'}
  <p class="cta"><a href="${escape(d.url)}" target="_blank" rel="noopener">View deal at ${escape(d.store)} →</a></p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
