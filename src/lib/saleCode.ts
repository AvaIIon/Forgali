// The sale calendar: which code the site shows, which seasonal look is on
// (SaleTheme.tsx) and the wording that goes with it. Everything switches by the
// clock, and goes back to the regular look and wording when the dates pass.
//
//   to 2026-12-26 23:59 EST   Boxing Day look, code BOXING10
//   to 2026-12-31 23:59 EST   New Year look, code NEWYEAR10
//   to 2027-01-03 23:59 EST   New Year look, no code
//
// Both codes are Shopify discount codes for an extra 10% off the order that end
// 2026-12-31 23:59 EST. For a new end date, change it in Shopify, here, and in
// hero.leadCode (src/i18n/messages.ts, EN + FR).
const BOXING_DAY_END = Date.UTC(2026, 11, 27, 4, 59, 59);
const NEW_YEAR_END = Date.UTC(2027, 0, 4, 4, 59, 59);
export const SALE_CODE_END = Date.UTC(2027, 0, 1, 4, 59, 59);

// Percent the code takes off, for the "with code" price on product pages.
export const SALE_CODE_PERCENT = 10;

export const saleCode = (now: number = Date.now()): string => (now < BOXING_DAY_END ? "BOXING10" : "NEWYEAR10");

export const saleCodeActive = (now: number = Date.now()): boolean => now < SALE_CODE_END;

// The look and its wording as message keys (top bar, homepage hero, sale links
// and titles), shared by the components and the middleware.ts stand-in so they
// always agree.
export const saleCopy = (now: number = Date.now()) => {
  const lead = saleCodeActive(now) ? "hero.leadCode" : "hero.lead";
  if (now < BOXING_DAY_END) {
    return {
      theme: "boxing",
      bar: "common.saleBarDay",
      kicker: "hero.kickerDay",
      title: "hero.titleDay",
      lead,
      sale: "nav.saleDay",
    } as const;
  }
  if (now < NEW_YEAR_END) {
    return {
      theme: "newYear",
      bar: "common.saleBarNewYear",
      kicker: "hero.kickerNewYear",
      title: "hero.titleNewYear",
      lead,
      sale: "nav.saleNewYear",
    } as const;
  }
  return {
    theme: null,
    bar: "common.saleBar",
    kicker: "hero.kicker",
    title: "hero.title",
    lead,
    sale: "nav.smartDeals",
  } as const;
};
