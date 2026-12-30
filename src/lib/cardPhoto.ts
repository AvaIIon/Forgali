import type { ConvertedProduct } from "@/services/shopifyService";
import { valueSoldOut } from "@/lib/variantStock";

const FINISH_NAMES = ["finish", "color", "wood finish"];
type Variant = ConvertedProduct["variants"][number];

const finishOf = (v: Variant) => v.options.find(o => FINISH_NAMES.includes(o.name.toLowerCase()));
const fileOf = (url: string) => (url.split("?")[0].split("/").pop() || url).toLowerCase();

const isOwnPhoto = (url: string, v: Variant) => !!v.image && fileOf(v.image) === fileOf(url);

/** Maker photos are named {item}-{colour code}__{angle}, and a SKU ends in the same colour code. */
const isInColourOf = (url: string, v: Variant) => {
  const code = v.sku?.toLowerCase().split("-").pop();
  return !!code && fileOf(url).includes(`-${code}__`);
};

/**
 * The main photo for a product card. It stays as it is while the colour it
 * shows is in stock. Otherwise the card shows the colour the product page opens
 * on, in the version (size, set, storage) closest to the one in the main photo.
 * A fully sold-out product keeps its main photo.
 */
export const cardPhoto = (product: ConvertedProduct): string => {
  const { image: main, variants } = product;
  const soldOut = (v: Variant) => {
    const finish = finishOf(v);
    return !!finish && valueSoldOut(variants, finish.name, finish.value);
  };
  const opensOn = variants.find(v => v.availableForSale);
  if (!main || !opensOn || !variants.some(soldOut)) return main;

  const own = variants.filter(v => isOwnPhoto(main, v));
  const shown = own.length > 0 ? own : variants.filter(v => isInColourOf(main, v));
  if (shown.some(v => !soldOut(v))) return main;

  const sameVersion = (v: Variant) =>
    v.options.filter(o => shown[0]?.options.some(s => s.name === o.name && s.value === o.value)).length;
  const inThatColour = variants.filter(
    v => v.availableForSale && v.image && finishOf(v)?.value === finishOf(opensOn)?.value
  );
  if (inThatColour.length === 0) return main;
  return inThatColour.reduce((best, v) => (sameVersion(v) > sameVersion(best) ? v : best)).image || main;
};

/**
 * A curated suggestion (custom.related_products) carries only a main photo.
 * This gives it the card photo once the catalogue has loaded.
 */
export const withCardPhoto = <T extends { handle: string; image: string }>(
  suggestion: T,
  catalogue: ConvertedProduct[]
): T => {
  const full = catalogue.find(p => p.handle === suggestion.handle);
  return full ? { ...suggestion, image: cardPhoto(full) || suggestion.image } : suggestion;
};
