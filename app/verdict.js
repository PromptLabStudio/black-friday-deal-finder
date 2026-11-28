// Verdict logic: how Deal Radar decides whether a deal is really a deal.
// The verdict comes only from the discount against the store's own listed
// usual price — never from a feeling. Bands are fixed so the signal stays
// honest even for small discounts, and the note says why in plain words.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedUsd(deal) {
  return Math.max(0, deal.was - deal.price);
}

// Five bands, from the deepest cut to a routine sale. A "Routine sale" is
// not a bad product — it is a small cut, and the site says so instead of
// dressing it up.
export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) {
    return { label: "Huge cut", cls: "v-huge", note: `${pct}% off the usual price — the deepest band on this board.` };
  }
  if (pct >= 40) {
    return { label: "Big cut", cls: "v-big", note: `${pct}% off the usual price — a genuinely large drop.` };
  }
  if (pct >= 25) {
    return { label: "Strong deal", cls: "v-strong", note: `${pct}% off the usual price — a solid Black Friday cut.` };
  }
  if (pct >= 15) {
    return { label: "Solid", cls: "v-solid", note: `${pct}% off the usual price — real savings, not the deepest.` };
  }
  return { label: "Routine sale", cls: "v-routine", note: `Only ${pct}% off the usual price — a small cut; check whether you need it now.` };
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
}

export function checkedDay(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

// All deals for the same product title, across stores, cheapest first.
// Used on the deal page so a shopper can compare the same product.
export function sameProduct(deals, deal) {
  return deals
    .filter((d) => d.title === deal.title)
    .sort((a, b) => a.price - b.price);
}

export const CATEGORIES = ["TV", "Audio", "Laptops", "Phones", "Gaming", "Tablets", "Wearables", "Smart home", "Streaming", "Kitchen", "Home", "Toys", "PC parts"];
