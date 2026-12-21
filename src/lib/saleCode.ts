// The sale code shown in the top bar's countdown pill (Header.tsx and the
// middleware.ts stand-in bar). NOEL = extra 10% off the order, a Shopify
// discount code that ends 2026-12-24 23:59 EST (extended from Dec 13). Once the end passes the pill
// disappears on its own and the bar goes back to one line; for a new code,
// change the two values here.
export const SALE_CODE = "NOEL";
// Percent the code takes off, for the "with code" price on product pages.
export const SALE_CODE_PERCENT = 10;
export const SALE_CODE_END = Date.UTC(2026, 11, 25, 4, 59, 59);

export const saleCodeActive = (now: number = Date.now()): boolean => now < SALE_CODE_END;
