// Which colours, sets and sizes can still be bought. One colour being sold out
// must never look like the whole product is, and the other way round.

type StockVariant = {
  availableForSale: boolean;
  options: Array<{ name: string; value: string }>;
};

const has = (v: StockVariant, name: string, value: string) =>
  v.options.some(o => o.name === name && o.value === value);

const matches = (v: StockVariant, selections: Record<string, string>) =>
  Object.entries(selections).every(([name, value]) => has(v, name, value));

/** True when nothing with this value can be bought: the colour is out in every set and size. */
export const valueSoldOut = (variants: StockVariant[], name: string, value: string): boolean =>
  !variants.some(v => v.availableForSale && has(v, name, value));

/** In-stock values first, sold-out ones at the end. Each group keeps its own order. */
export const soldOutLast = <T>(values: T[], soldOut: (value: T) => boolean): T[] => [
  ...values.filter(v => !soldOut(v)),
  ...values.filter(soldOut),
];

/** True when this value is sold out together with everything else that is selected. */
export const choiceSoldOut = (
  variants: StockVariant[],
  selections: Record<string, string>,
  name: string,
  value: string
): boolean => {
  const exact = variants.find(v => matches(v, { ...selections, [name]: value }));
  return exact ? !exact.availableForSale : valueSoldOut(variants, name, value);
};

/**
 * The selection after a click. It keeps the other choices when that exact
 * combination exists. When it does not, or when a clicked COLOUR is sold out
 * only in the chosen set or size, it moves to the closest one that is in stock,
 * so a colour that is not crossed out never lands on "Out of Stock".
 */
export const selectionAfterClick = (
  variants: StockVariant[],
  selections: Record<string, string>,
  name: string,
  value: string,
  isColour: boolean
): Record<string, string> => {
  const next = { ...selections, [name]: value };
  const exact = variants.find(v => matches(v, next));
  if (exact && (exact.availableForSale || !isColour)) return next;

  const carriers = variants.filter(v => has(v, name, value));
  const inStock = carriers.filter(v => v.availableForSale);
  if (exact && inStock.length === 0) return next;

  const kept = (v: StockVariant) => v.options.filter(o => selections[o.name] === o.value).length;
  const pool = inStock.length > 0 ? inStock : carriers;
  if (pool.length === 0) return next;
  const closest = pool.reduce((best, v) => (kept(v) > kept(best) ? v : best));
  return Object.fromEntries(
    closest.options.filter(o => o.value !== "Default Title").map(o => [o.name, o.value])
  );
};
