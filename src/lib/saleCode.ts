// The sale code shown in the top bar's countdown pill (Header.tsx and the
// middleware.ts stand-in bar), the homepage hero line, the cart and the
// product pages. BOXING10 = extra 10% off the order, a Shopify discount code
// that ends 2026-12-31 23:59 EST. Once the end passes, all of them go back to
// their regular wording on their own; for a new code, change the values here
// and the date in hero.leadCode (src/i18n/messages.ts, EN + FR).
export const SALE_CODE = "BOXING10";
// Percent the code takes off, for the "with code" price on product pages.
export const SALE_CODE_PERCENT = 10;
export const SALE_CODE_END = Date.UTC(2027, 0, 1, 4, 59, 59);

export const saleCodeActive = (now: number = Date.now()): boolean => now < SALE_CODE_END;

// Sale wording as message keys (top bar, homepage hero, sale links and titles),
// shared by the components and the middleware.ts stand-in so they always agree:
// "Boxing Day" until the end of 2026-12-26 EST, "Boxing Week" while the code
// still runs after that, then the regular wording. `boxing` also turns on the
// packing tape (PackingTape.tsx) and the small box icons, so the whole theme
// comes down by itself with the code.
const BOXING_DAY_END = Date.UTC(2026, 11, 27, 4, 59, 59);

export const saleCopy = (now: number = Date.now()) => {
  if (!saleCodeActive(now)) {
    return {
      boxing: false,
      bar: "common.saleBar",
      kicker: "hero.kicker",
      title: "hero.title",
      lead: "hero.lead",
      sale: "nav.smartDeals",
    } as const;
  }
  return now < BOXING_DAY_END
    ? ({
        boxing: true,
        bar: "common.saleBarDay",
        kicker: "hero.kickerDay",
        title: "hero.titleDay",
        lead: "hero.leadCode",
        sale: "nav.saleDay",
      } as const)
    : ({
        boxing: true,
        bar: "common.saleBarWeek",
        kicker: "hero.kickerWeek",
        title: "hero.titleWeek",
        lead: "hero.leadCode",
        sale: "nav.saleWeek",
      } as const);
};
