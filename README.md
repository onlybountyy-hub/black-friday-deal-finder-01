# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/onlybountyy-hub/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/onlybountyy-hub/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday deal finder with 46 deals checked on the store's own page on 27 Nov 2026 — every deal with product, store, sale price, usual price, discount, store link and check time, plus search, filters, sort, and same-product comparison across Target and B&H Photo.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

---

<sub>Entered on [make.fun](https://make.fun/?ref=coc-1&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>

## How "checked" works

Every price on this site was read by the builder on the store's own page (target.com or bhphotovideo.com) on 27 Nov 2026, with the store's own "reg" price as the usual price. Discounts are computed in code from those two prices — never typed in by hand. Best Buy, Walmart and Amazon blocked the builder's checks that day, so no prices from them are listed: fewer stores, no guessed prices.

## The deal signal

- **Real deal** — 25% off or more AND the lowest price observed for that product across the stores checked.
- **Decent** — 10–24% off, or 25%+ but cheaper at another store checked.
- **Weak** — under 10% off.

4 products were checked at both stores (AirPods Pro 3, Bose QuietComfort, Bose QuietComfort Earbuds, Bose QuietComfort Ultra Earbuds 2nd Gen) — see `#/compare`.

## Layout

- `app/` — the static site, no build step, no runtime network. `data.js` holds the 46 checked deals; `signal.js` computes discounts and signals; `views.js` renders list / detail / compare pages; `main.js` routes and wires search, filters and sort.
- `main.ts` — validates the deals and screenshots, copies `app/` and `screenshots/` to `/output`, and writes `dossier.json` via `vendor/makefun-frontend.ts`.
- `screenshots/` — 1-cover (list, search "airpods" + Audio filter), 2-compare, 3-detail, 4-phone.
