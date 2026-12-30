// Live price and stock for middleware.ts.
//
// The product feeds (public/google-feed.xml, public/google-merchant-feed.xml)
// and src/data/product-meta.json are written at deploy time, while stock changes
// in Shopify several times a day. On 2026-12-30 both feeds and the initial HTML
// still said "in stock" for 10 products that had been completely sold out for
// days, with Google Shopping ads running on them. So the edge reads the few
// fields that move (price, availability, SKU) per request and lays them over
// the built copy; titles, photos and descriptions still come from the build.
//
// The rules below mirror scripts/generate-feed.mjs (selectedVariant and the
// card price). Keep the two in sync. Every function throws on failure so the
// caller can fall back to the built copy. No React, window or import.meta here:
// the edge bundle imports this file directly.

// Public Storefront token, committed on purpose: src/services/shopifyService.ts
// explains why. Same duplication, same reason, as src/lib/blog.ts.
const PUBLIC_STOREFRONT_TOKEN = "a657d35533c14d8ad23c908b75c56427";
const STOREFRONT_URL = "https://kjrq9s-yp.myshopify.com/api/2025-01/graphql.json";

export interface LiveProduct {
  /** Price of the variant the product page opens on, "1234.00". */
  price: string;
  currency: string;
  /** SKU of that same variant, "" when it has none. */
  sku: string;
  /** Can that variant be bought? The feeds' availability. */
  buyable: boolean;
  /** Can any variant be bought? The page's own JSON-LD availability. */
  available: boolean;
  /** Cheapest variant a shopper can buy (card price), and whether prices vary. */
  listPrice: string | null;
  pricesVary: boolean;
}

interface VariantNode {
  sku: string | null;
  availableForSale: boolean;
  price: { amount: string; currencyCode: string };
}
interface ProductNode {
  handle: string;
  availableForSale: boolean;
  variants: { nodes: VariantNode[] };
}

const FIELDS =
  "handle availableForSale variants(first: 100) { nodes { sku availableForSale price { amount currencyCode } } }";

async function storefront<T>(query: string, variables: Record<string, unknown>, timeoutMs: number): Promise<T> {
  const res = await fetch(STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": PUBLIC_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Storefront API HTTP ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) throw new Error(`Storefront API: ${json.errors.map((e) => e.message).join(", ")}`);
  if (!json.data) throw new Error("Storefront API: empty response");
  return json.data;
}

export function toLive(p: ProductNode): LiveProduct | null {
  const variants = p.variants.nodes;
  // First available variant, else the first: what ProductPage.tsx opens on.
  const shown = variants.find((v) => v.availableForSale) ?? variants[0];
  if (!shown || !(Number(shown.price?.amount) > 0)) return null;
  const positive = variants.filter((v) => Number(v.price?.amount) > 0);
  const buyable = positive.filter((v) => v.availableForSale);
  const amounts = (buyable.length ? buyable : positive).map((v) => Number(v.price.amount));
  return {
    price: Number(shown.price.amount).toFixed(2),
    currency: shown.price.currencyCode || "CAD",
    sku: (shown.sku ?? "").trim(),
    buyable: shown.availableForSale === true,
    available: p.availableForSale === true,
    listPrice: amounts.length ? Math.min(...amounts).toFixed(2) : null,
    pricesVary: amounts.length ? Math.max(...amounts) > Math.min(...amounts) : false,
  };
}

/** One product, or null when Shopify has no visible product by that handle. */
export async function fetchLiveProduct(handle: string, timeoutMs: number): Promise<LiveProduct | null> {
  const data = await storefront<{ product: ProductNode | null }>(
    `query($handle: String!) { product(handle: $handle) { ${FIELDS} } }`,
    { handle },
    timeoutMs
  );
  return data.product ? toLive(data.product) : null;
}

/** Every published product by handle. Throws rather than return part of the catalogue. */
export async function fetchLiveCatalog(timeoutMs: number): Promise<Map<string, LiveProduct>> {
  const live = new Map<string, LiveProduct>();
  let after: string | null = null;
  for (let page = 0; page < 10; page++) {
    const data: { products: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: ProductNode[] } } =
      await storefront(
        `query($after: String) { products(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { ${FIELDS} } } }`,
        { after },
        timeoutMs
      );
    for (const p of data.products.nodes) {
      const l = toLive(p);
      if (l) live.set(p.handle, l);
    }
    if (!data.products.pageInfo.hasNextPage) return live;
    after = data.products.pageInfo.endCursor;
  }
  throw new Error("Storefront API: more pages than expected");
}

// The catalogue sits at ~300 products. Far fewer means the read went wrong, and
// using it would mark real products out of stock.
const MIN_LIVE_PRODUCTS = 200;

const AVAILABILITY = /<g:availability>[^<]*<\/g:availability>/;
// First match only: the item's own price comes before the one inside <g:shipping>.
const PRICE = /<g:price>[^<]*<\/g:price>/;

/** The built feed with each item's price and availability replaced by the live ones. */
export function refreshFeed(xml: string, live: Map<string, LiveProduct>): string {
  if (live.size < MIN_LIVE_PRODUCTS) throw new Error(`Only ${live.size} live products`);
  return xml.replace(/<item>[\s\S]*?<\/item>/g, (item) => {
    const handle = item.match(/<g:link>[^<]*\/product\/([^<?#]+)<\/g:link>/)?.[1];
    if (!handle) return item;
    const p = live.get(handle);
    // Gone from Shopify since the last deploy: nothing left to buy.
    if (!p) return item.replace(AVAILABILITY, "<g:availability>out of stock</g:availability>");
    return item
      .replace(PRICE, () => `<g:price>${p.price} ${p.currency}</g:price>`)
      .replace(AVAILABILITY, () => `<g:availability>${p.buyable ? "in stock" : "out of stock"}</g:availability>`);
  });
}
