// Deal Radar's wiring: hash routes (#/ list, #/deal/<id> detail) plus the
// list page's live search, category chips, store and discount filters and
// sorting. Everything runs from the data in data.js; no network is used.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { discountPct } from "./verdict.js";
import { listPage, dealPage, missingPage, dealRows } from "./views.js";

const app = document.getElementById("app");

// One object holds the whole filter state, so a change re-renders from it.
const state = { q: "", cat: "All", store: "All", minDisc: 0, sort: "cut", filtered: [...deals] };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.minDisc) return false;
    if (q && !(d.title.toLowerCase().includes(q) || d.store.toLowerCase().includes(q))) return false;
    return true;
  });
  if (state.sort === "cut") list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  else if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => a.title.localeCompare(b.title));
  state.filtered = list;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | Deal Radar`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    // A list URL may carry its filters, so a filtered view is shareable:
    // #/?cat=Audio&mindisc=40&store=Amazon&sort=cut&q=airpods
    const query = new URLSearchParams((location.hash.split("?")[1] ?? "").split("#")[0]);
    if (query.has("cat")) state.cat = query.get("cat");
    if (query.has("store")) state.store = query.get("store");
    if (query.has("mindisc")) state.minDisc = Number(query.get("mindisc")) || 0;
    if (query.has("sort")) state.sort = query.get("sort");
    if (query.has("q")) state.q = query.get("q");
    applyFilters();
    document.title = "Deal Radar — Black Friday 2026";
    app.innerHTML = listPage(state);
    wireControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireControls() {
  const q = document.getElementById("q");
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const refresh = () => {
    applyFilters();
    grid.innerHTML = dealRows(state.filtered);
    count.textContent = `Showing ${state.filtered.length} of ${deals.length} deals`;
  };
  q.addEventListener("input", () => { state.q = q.value; refresh(); });
  document.querySelectorAll("#cats .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.cat = chip.dataset.cat;
      document.querySelectorAll("#cats .chip").forEach((c) => c.classList.toggle("on", c === chip));
      refresh();
    });
  });
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; refresh(); });
  document.getElementById("mindisc").addEventListener("change", (e) => { state.minDisc = Number(e.target.value); refresh(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; refresh(); });
}

window.addEventListener("hashchange", render);
render();
