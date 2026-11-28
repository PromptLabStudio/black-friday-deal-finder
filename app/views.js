// Rendering: every piece of HTML Deal Radar shows, built as strings.
// The list page renders deal cards; the deal page renders one deal in full
// with its verdict, its check record and the same product at other stores.

import { deals } from "./data.js";
import { discountPct, savedUsd, verdictFor, money, checkedDay, sameProduct } from "./verdict.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  return `
  <article class="card">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <div class="prices">
      <span class="sale">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="save">You save ${money(savedUsd(deal))}</p>
    <p class="verdict ${v.cls}">${v.label}</p>
    <p class="checked">Checked ${checkedDay(deal.checked)} · ${esc(deal.source)}</p>
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
  </article>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return `<p class="empty">No deals match those filters. Clear the search or widen the discount to see the full board again.</p>`;
  }
  return list.map(dealCard).join("");
}

export function listPage(state) {
  const count = state.filtered.length;
  const total = deals.length;
  const stores = [...new Set(deals.map((d) => d.store))].length;
  const best = [...deals].sort((a, b) => discountPct(b) - discountPct(a))[0];
  return `
  <section class="hero">
    <p class="kicker">Black Friday · Cyber Monday 2026</p>
    <h2>Every deal checked. Nothing invented.</h2>
    <p class="lede">${total} real deals from ${stores} stores, each with its sale price, its usual price and the day its price was checked. The verdict on each card comes from the discount alone — a small cut is labelled a small cut.</p>
    <p class="top-pick">Deepest cut right now: <a href="#/deal/${best.id}">${esc(best.title)}</a> at ${esc(best.store)} — ${money(best.price)} (was ${money(best.was)}, −${discountPct(best)}%).</p>
  </section>
  <section class="controls" aria-label="Search and filters">
    <input id="q" type="search" placeholder="Search products or stores…" value="${esc(state.q)}" aria-label="Search deals">
    <div class="chips" id="cats">
      ${["All", ...new Set(deals.map((d) => d.category))].map((c) => `<button class="chip${state.cat === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
    </div>
    <div class="selects">
      <label>Store
        <select id="store">
          ${["All", ...new Set(deals.map((d) => d.store))].map((s) => `<option${state.store === s ? " selected" : ""}>${esc(s)}</option>`).join("")}
        </select>
      </label>
      <label>Min. discount
        <select id="mindisc">
          ${[["Any", 0], ["25%+", 25], ["40%+", 40], ["50%+", 50]].map(([label, v]) => `<option value="${v}"${state.minDisc === v ? " selected" : ""}>${label}</option>`).join("")}
        </select>
      </label>
      <label>Sort by
        <select id="sort">
          ${[["cut", "Biggest cut first"], ["low", "Lowest price"], ["high", "Highest price"], ["az", "Name A–Z"]].map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`).join("")}
        </select>
      </label>
    </div>
    <p class="count" id="count">Showing ${count} of ${total} deals</p>
  </section>
  <section class="grid" id="grid">${dealRows(state.filtered)}</section>`;
}

export function dealPage(deal) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const others = sameProduct(deals, deal);
  const compare = others.length > 1
    ? `<section class="compare">
        <h3>Same product, other stores</h3>
        <table>
          <thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead>
          <tbody>
            ${others.map((o) => `<tr${o.id === deal.id ? ' class="here"' : ""}><td>${esc(o.store)}</td><td>${money(o.price)}</td><td>−${discountPct(o)}%</td><td><a href="${esc(o.url)}" target="_blank" rel="noopener">View ↗</a></td></tr>`).join("")}
          </tbody>
        </table>
        <p class="compare-note">Cheapest first. ${others[0].store} is the lowest price for this product on this board.</p>
      </section>`
    : `<p class="compare-note">Only one store on this board carries this product right now.</p>`;
  return `
  <p class="back"><a href="#/">← All deals</a></p>
  <article class="detail">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
    </div>
    <h2>${esc(deal.title)}</h2>
    <div class="prices big">
      <span class="sale">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="save">You save ${money(savedUsd(deal))} against the store's usual price.</p>
    <p class="verdict ${v.cls}">${v.label}</p>
    <p class="verdict-note">${v.note}</p>
    <p class="checked">Price checked ${checkedDay(deal.checked)}. Source: ${esc(deal.source)}. "Usual price" is the store's own listed was-price; the discount is the sale price against it.</p>
    <a class="buy big-buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
  </article>
  ${compare}`;
}

export function missingPage() {
  return `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>`;
}
