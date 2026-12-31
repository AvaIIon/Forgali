// Order of the "Shop Bedroom" page (/category/bedroom).
//
// Shopify's catalogue order puts whole collections side by side: 21 bunk beds
// first, then three sizes of the same bed in a row. This spreads the products
// out so every screen shows a range: bed types, dressers and nightstands,
// different collections, different colours.
//
// Plain JavaScript on purpose: CategoryPage.tsx and scripts/generate-feed.mjs
// (the crawlable list middleware.ts serves) both import THIS file, so the two
// orders cannot drift apart. Types are in bedroomOrder.d.mts.
//
// Deterministic: same catalogue in, same order out. No randomness, so the page
// does not jump around between visits.

/** Dressers and nightstands sit under Storage, and also show on Shop Bedroom. */
const FURNITURE_TYPES = ["dresser", "nightstand"];
export const isBedroomFurniture = (productType) =>
  FURNITURE_TYPES.includes(String(productType || "").toLowerCase());

const UPHOLSTERED = /upholstered|ashland|hadley/;

const kindOf = (title, productType) => {
  const type = String(productType || "").toLowerCase();
  if (FURNITURE_TYPES.includes(type)) return type;
  if (/bunk/.test(title)) return /l-shaped/.test(title) ? "corner bunk" : "bunk";
  if (/loft/.test(title)) return "loft";
  if (/daybed/.test(title)) return "daybed";
  if (/canopy/.test(title)) return "canopy";
  if (UPHOLSTERED.test(title)) return "upholstered";
  return "bed";
};

// The same bed in another size (or the same bunk in another size pair) is the
// same picture to a shopper, so sizes are dropped from the design name.
const designOf = (title) =>
  title
    .replace(/plank & beam/g, "")
    .replace(/\b(twin xl|twin|full|queen|king|over|size)\b/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

// Two makers, two names for one look.
const COLLECTIONS = [
  [/modern farmhouse|rustic/, "farmhouse"],
  [/mid.century|parker/, "mid-century"],
  [/nicholas|modern upholstered/, "nicholas"],
  [/ashland|elio|hadley|harbor|haven|kenzie|lane|lind\b|linea|morgan|peyton|sera|willow/, null],
  [/modern/, "modern"],
];
const collectionOf = (title) => {
  for (const [pattern, name] of COLLECTIONS) {
    const m = pattern.exec(title);
    if (m) return name ?? m[0];
  }
  return "classic";
};

const colourOf = (finish) =>
  String(finish || "")
    .toLowerCase()
    .replace(/\b(embossed|rustic|farmhouse|linen|swiss|wash)\b/g, "")
    .split(/\s+and\s+|\//)[0]
    .trim();

const fileOf = (url) => String(url || "").split("?")[0].split("/").pop().toLowerCase();

/**
 * Finish shown in the main photo: the option that uses the same photo, else the
 * one whose SKU ends in the colour code in the file name ({item}-{code}__{angle}),
 * else the first option.
 */
export const photoFinish = (image, variants) => {
  const file = fileOf(image);
  const code = /-([a-z]?\d{2,3})__/.exec(file)?.[1];
  const inPhoto =
    (file && variants.find((v) => fileOf(v.image) === file)) ||
    (code && variants.find((v) => String(v.sku || "").toLowerCase().endsWith(`-${code}`)));
  return (inPhoto || variants[0])?.finish || "";
};

// How far apart two alike products should sit. The grid is 4 across on a
// computer, 3 on a tablet and 2 on a phone, so neighbours are 1 to 4 apart.
const near = (distance, reach) => (distance <= reach ? (reach + 1 - distance) / reach : 0);

/**
 * @param items products in catalogue order
 * @param describe product -> { title, productType, finish } (English)
 */
export function mixBedroom(items, describe) {
  const left = items.map((item, index) => {
    const d = describe(item);
    const title = String(d.title || "").toLowerCase();
    return {
      item,
      index,
      kind: kindOf(title, d.productType),
      design: designOf(title),
      collection: collectionOf(title),
      colour: colourOf(d.finish),
    };
  });
  const total = left.length;
  const count = (key) => left.reduce((m, x) => m.set(x[key], (m.get(x[key]) || 0) + 1), new Map());
  const kinds = count("kind");
  const designs = count("design");
  const placedKinds = new Map();
  const last = { kind: new Map(), design: new Map(), collection: new Map(), colour: new Map() };
  const since = (key, x, position) =>
    last[key].has(x[key]) ? position - last[key].get(x[key]) : Infinity;

  const out = [];
  for (let position = 0; position < total; position++) {
    let best = null;
    let bestCost = Infinity;
    for (const x of left) {
      // Pace: a kind with n products comes up every total/n places, from the top.
      // Dressers and nightstands start a little later, so the page opens on beds.
      const start = FURNITURE_TYPES.includes(x.kind) ? 0.3 : 0;
      const due = ((placedKinds.get(x.kind) || 0) + start) * (total / kinds.get(x.kind));
      const designGap = Math.min(30, total / designs.get(x.design));
      const cost =
        (due - position) +
        60 * near(since("design", x, position), designGap) +
        24 * near(since("kind", x, position), 3) +
        18 * near(since("collection", x, position), 5) +
        10 * near(since("colour", x, position), 4) +
        x.index / total;
      if (cost < bestCost) {
        bestCost = cost;
        best = x;
      }
    }
    left.splice(left.indexOf(best), 1);
    placedKinds.set(best.kind, (placedKinds.get(best.kind) || 0) + 1);
    for (const key of Object.keys(last)) last[key].set(best[key], position);
    out.push(best.item);
  }
  return out;
}
