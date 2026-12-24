import type { ConvertedProduct } from "@/services/shopifyService";
import { isSizeLikeOption } from "@/lib/sizeSiblings";

// The one-line size next to the price on the product page. It reads the same
// specs.dimension_table rows the Details tab lists, and returns null (the page
// then shows nothing) whenever those numbers may not describe exactly what the
// shopper has selected. It never works a size out from the title or a photo.

export type MainSize =
  | { kind: "box"; length: string; width: string; height: string }
  | { kind: "round"; diameter: string; height: string };

// The longest piece in the catalogue is about 104 inches. Anything past this is
// a typing slip in Shopify (a 38.25" chair was saved as 3825 on 2026-12-23).
const MAX_INCHES = 144;

export const mainSize = (
  product: Pick<ConvertedProduct, "productType" | "options" | "specs">,
  selections: Record<string, string>,
): MainSize | null => {
  // A set is a table plus benches or chairs and the table holds one row of
  // numbers: some sets list the table, some the footprint, one the bench.
  if (/\bset\b/i.test(product.productType)) return null;
  // One listing, several sizes, one row of numbers: it fits only one of them.
  if (product.options.some(o => isSizeLikeOption(o.name) && o.values.length > 1)) return null;
  // The numbers are for the bed on its own; the desk version stands longer.
  if (Object.values(selections).some(v => /\bdesk\b/i.test(v))) return null;

  const inches = (label: string): string | null => {
    const row = product.specs.dimensionTable?.find(r => r.label === label);
    if (!row || row.unit?.toUpperCase() !== "IN") return null;
    const n = Number(row.value);
    return n > 0 && n <= MAX_INCHES ? row.value : null;
  };

  const height = inches("Height (H)");
  if (!height) return null;
  const diameter = inches("Diameter");
  if (diameter) return { kind: "round", diameter, height };
  const length = inches("Length (L)");
  const width = inches("Width (W)");
  return length && width ? { kind: "box", length, width, height } : null;
};
