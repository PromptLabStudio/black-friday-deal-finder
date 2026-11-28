[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/PromptLabStudio/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/PromptLabStudio/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Radar — Black Friday 2026

A static deal finder for Black Friday and Cyber Monday 2026: **45 real deals from 8 stores**, each with its product, store, store link, sale price, usual price, discount and the day its price was checked.

Every deal was read from a named deals roundup on 28 Nov 2026 and carries its source on its card. The verdict on each deal comes from the discount alone — a small cut is labelled a small cut, never dressed up. The list is searchable and filterable by category, store and minimum discount, sortable by biggest cut, and each product page compares the same product across stores.

## How it is built

- `main.ts` (Node 22) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-frontend.ts`.
- `app/` is plain static files — no build step, no network at runtime:
  - `index.html` — the shell
  - `data.js` — the 45 deals, each with price, usual price, store link, check time and source
  - `verdict.js` — discount math and the five verdict bands
  - `views.js` — list cards, the deal page and the cross-store comparison
  - `main.js` — hash routes (`#/` list, `#/deal/<id>` detail) and the live search/filters
  - `style.css` — the dark "midnight sale" design, local only
- `screenshots/` — 4 real renders of the site (desktop list, filtered view, deal page, phone list). `shots.json` says which views they show.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Method

Prices were read on 28 Nov 2026 from The Shortcut (prices checked Fri 27 Nov), Benzinga via TradingView (27 Nov), WIRED's Black Friday guide (updated 27 Nov), TrendThread's Black Friday diary (27 Nov entry), BeeBulletin (checked 27 Nov), NerdSnack (confirmed 27 Nov), Popular Science's Amazon guide (Amazon Black Friday Week, runs to 30 Nov) and a Black Friday ads roundup. "Usual price" is the store's own listed was-price. Prices can change at the store — check the price at checkout before you buy.

Deal Radar is an independent deal board, not affiliated with any store named here. Built for the [Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01) on make.fun.

## License

MIT — see [LICENSE](LICENSE).
