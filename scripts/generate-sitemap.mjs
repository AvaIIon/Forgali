// Regenerates public/sitemap.xml from the Storefront API at build time.
//
// Runs as an npm `prebuild` step. It is intentionally best-effort: any failure
// (missing env vars, network error, timeout) is caught and the process exits 0,
// so a sitemap hiccup can NEVER break a deploy. The committed public/sitemap.xml
// stays as a fallback if this doesn't run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SITE = "https://www.forgali.com";
const STATIC_ROUTES = [
  ["/", "1.0"],
  ["/category/bedroom", "0.8"],
  ["/category/bunk-beds", "0.8"],
  ["/category/loft-beds", "0.8"],
  ["/category/single-beds", "0.8"],
  ["/category/dining", "0.8"],
  ["/category/living", "0.8"],
  ["/category/accessories", "0.8"],
  ["/category/mattresses", "0.8"],
  // Subcategory pages with their own SEO (self-canonical, distinct titles +
  // buying-guide copy) — surfaced so Google can discover and rank each term.
  ["/category/loft-beds?subcategory=low-loft", "0.7"],
  ["/category/loft-beds?subcategory=mid-loft", "0.7"],
  ["/category/loft-beds?subcategory=high-loft", "0.7"],
  ["/category/loft-beds?subcategory=loft-with-desk", "0.7"],
  ["/category/bunk-beds?subcategory=low-bunk", "0.7"],
  ["/category/bunk-beds?subcategory=twin-over-twin", "0.7"],
  ["/category/bunk-beds?subcategory=twin-over-full", "0.7"],
  ["/category/bunk-beds?subcategory=full-over-full", "0.7"],
  ["/category/bunk-beds?subcategory=queen-bunk", "0.7"],
  ["/category/bunk-beds?subcategory=l-shaped", "0.7"],
  ["/category/bunk-beds?subcategory=with-stairs", "0.7"],
  ["/category/bunk-beds?subcategory=with-trundle", "0.7"],
  ["/category/accessories?subcategory=storage", "0.7"],
  ["/category/accessories?subcategory=nightstands", "0.7"],
  ["/category/dining?subcategory=dining-tables", "0.7"],
  ["/category/dining?subcategory=dining-chairs", "0.7"],
  ["/category/dining?subcategory=dining-benches", "0.7"],
  ["/category/dining?subcategory=bar-counter-chairs", "0.7"],
  ["/category/dining?subcategory=dining-sets", "0.7"],
  ["/category/living?subcategory=coffee-tables", "0.7"],
  ["/category/living?subcategory=console-tables", "0.7"],
  ["/category/living?subcategory=side-tables", "0.7"],
  ["/category/living?subcategory=sideboards", "0.7"],
  ["/category/living?subcategory=tv-stands", "0.7"],
  ["/category/living?subcategory=shelves", "0.7"],
  ["/category/living?subcategory=entryway", "0.7"],
  ["/category/dining?subcategory=round-dining-tables", "0.7"],
  ["/category/dining?subcategory=kitchen-tables", "0.7"],
  ["/category/dining?subcategory=mid-century-modern", "0.7"],
  ["/category/dining?subcategory=counter-stools", "0.7"],
  ["/category/dining?subcategory=bar-stools", "0.7"],
  ["/category/living?subcategory=round-coffee-tables", "0.7"],
  ["/category/living?subcategory=console-tables-with-storage", "0.7"],
  ["/category/living?subcategory=mid-century-modern", "0.7"],
  ["/category/dining?subcategory=dining-chair-sets", "0.7"],
  ["/category/dining?subcategory=upholstered-dining-chairs", "0.7"],
  ["/category/dining?subcategory=large-dining-tables", "0.7"],
  ["/category/dining?subcategory=counter-height-tables", "0.7"],
  ["/category/living?subcategory=small-console-tables", "0.7"],
  // Buying guides — keep in sync with src/lib/guides.ts (plain-node script,
  // can't import the TS module).
  ["/guides", "0.7"],
  ["/guides/dining-table-size", "0.6"],
  ["/guides/dining-bench-vs-chairs", "0.6"],
  ["/guides/banquette-breakfast-nook", "0.6"],
  ["/guides/counter-vs-bar-height-stools", "0.6"],
  ["/guides/coffee-table-size", "0.6"],
  ["/guides/console-table-behind-sofa", "0.6"],
  ["/guides/solid-pine-furniture-care", "0.6"],
  ["/guides/plank-and-beam-finishes", "0.6"],
  ["/guides/tv-stand-size", "0.6"],
  ["/guides/sideboard-vs-buffet-vs-credenza", "0.6"],
  ["/guides/entryway-bench-size", "0.6"],
  ["/guides/side-table-height", "0.6"],
  ["/guides/mantel-shelf-height", "0.6"],
  ["/guides/mid-century-modern-furniture", "0.6"],
  // Blog index; the posts themselves are fetched below (they live in Shopify).
  ["/blog", "0.7"],
  ["/smart-deals", "0.8"],
  ["/about", "0.6"],
  ["/contact", "0.6"],
  ["/faqs", "0.6"],
  ["/warranty", "0.6"],
  ["/shipping", "0.6"],
  ["/returns", "0.6"],
  ["/assembly", "0.6"],
  ["/safety-standards", "0.6"],
];

// Handles that exist in Shopify but must never be advertised to search engines
// (internal test products, staging fixtures). Keep this list short and explain each.
const EXCLUDED_HANDLES = new Set([
  "checkout-test-item", // $2 fixture used to prove the payment path; not a real product
]);

// Public Storefront token — see src/services/shopifyService.ts for why this is
// committed rather than kept secret. Duplicated (not imported) because this is a
// plain-node prebuild script that never goes through the TypeScript pipeline.
// Keep the two in sync if the token is ever rotated.
const PUBLIC_STOREFRONT_TOKEN = "a657d35533c14d8ad23c908b75c56427";
const DEFAULT_STORE_DOMAIN = "kjrq9s-yp.myshopify.com";

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN || DEFAULT_STORE_DOMAIN;
// Ignore a private token here too, so revoking the leaked one can't silently
// freeze the sitemap at its committed fallback.
const configuredToken = process.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const token =
  configuredToken && !configuredToken.startsWith("shpat_")
    ? configuredToken
    : PUBLIC_STOREFRONT_TOKEN;
const API_VERSION = "2025-01";

// <lastmod> per URL, where a real change date exists: Shopify's updatedAt for
// products, publishedAt for blog posts, the guide's own `updated` field for
// guides. Routes with no real date get no <lastmod> at all; a build-date stamp
// on every URL teaches Google to ignore the field.
const LASTMOD = new Map();
const toDay = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? String(iso).slice(0, 10) : null);

// guides.ts is TypeScript, so its slug/updated pairs are read as text. A miss
// (file moved, field renamed) just leaves the guides without a <lastmod>.
function readGuideDates(root) {
  try {
    const src = readFileSync(join(root, "src", "lib", "guides.ts"), "utf-8");
    const re = /slug:\s*"([a-z0-9-]+)"[\s\S]*?updated:\s*"(\d{4}-\d{2}-\d{2})"/g;
    let m;
    while ((m = re.exec(src))) LASTMOD.set(`/guides/${m[1]}`, m[2]);
  } catch {
    /* best-effort */
  }
}

async function fetchHandles() {
  const url = `https://${domain}/api/${API_VERSION}/graphql.json`;
  const header = "X-Shopify-Storefront-Access-Token";

  const handles = [];
  let cursor = null;
  let pages = 0;
  while (pages < 20) {
    pages++;
    const query = `{ products(first: 250${cursor ? `, after: "${cursor}"` : ""}) {
      pageInfo { hasNextPage endCursor } edges { node { handle updatedAt } } } }`;
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", [header]: token },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    });
    clearTimeout(t);
    const json = await res.json();
    const data = json?.data?.products;
    if (!data) break;
    for (const e of data.edges) {
      const handle = e?.node?.handle;
      if (handle) {
        handles.push(handle);
        const day = toDay(e.node.updatedAt);
        if (day) LASTMOD.set(`/product/${handle}`, day);
      }
    }
    if (data.pageInfo?.hasNextPage) cursor = data.pageInfo.endCursor;
    else break;
  }
  return [...new Set(handles)].sort();
}

// Blog posts live in Shopify (src/lib/blog.ts, blog handle "news"), so their
// URLs are read from the same Storefront API at build time. Best-effort like
// everything else here: a failure just leaves the posts out of this deploy's
// sitemap (the /blog page still links every one of them).
const BLOG_HANDLE = "news";

async function fetchArticleHandles() {
  const url = `https://${domain}/api/${API_VERSION}/graphql.json`;
  const header = "X-Shopify-Storefront-Access-Token";
  const query = `{ blog(handle: "${BLOG_HANDLE}") { articles(first: 250, sortKey: PUBLISHED_AT, reverse: true) {
    edges { node { handle publishedAt } } } } }`;
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 15000);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", [header]: token },
    body: JSON.stringify({ query }),
    signal: controller.signal,
  });
  clearTimeout(t);
  const json = await res.json();
  const edges = json?.data?.blog?.articles?.edges ?? [];
  for (const e of edges) {
    const day = toDay(e?.node?.publishedAt);
    if (e?.node?.handle && day) LASTMOD.set(`/blog/${e.node.handle}`, day);
  }
  return [...new Set(edges.map((e) => e?.node?.handle).filter(Boolean))];
}

function buildXml(handles, articles = []) {
  // EXCLUDED_HANDLES is a "don't advertise to search engines" list, NOT a
  // "doesn't exist" list — so it is applied here and nowhere else. The handle
  // set middleware.ts consumes must stay complete, or a live-but-unlisted page
  // (the $2 payment fixture) would start answering 404 to real visitors.
  const rows = [
    ...STATIC_ROUTES.map(([loc, pri]) => ({ loc, pri })),
    ...articles.map((h) => ({ loc: `/blog/${h}`, pri: "0.6" })),
    ...handles
      .filter((h) => !EXCLUDED_HANDLES.has(h))
      .map((h) => ({ loc: `/product/${h}`, pri: "0.6" })),
  ];
  const body = rows
    .map(
      ({ loc, pri }) =>
        `  <url><loc>${SITE}${loc.replace(/&/g, "&amp;")}</loc>${
          LASTMOD.has(loc) ? `<lastmod>${LASTMOD.get(loc)}</lastmod>` : ""
        }<changefreq>weekly</changefreq><priority>${pri}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const out = join(root, "public", "sitemap.xml");
  const handlesOut = join(root, "src", "data", "product-handles.json");
  if (!domain || !token) {
    console.warn("[sitemap] Shopify env vars not set — keeping committed sitemap.xml");
    return;
  }
  readGuideDates(root);
  const handles = await fetchHandles();
  if (!handles.length) {
    console.warn("[sitemap] no product handles returned — keeping committed sitemap.xml");
    return;
  }
  const articles = await fetchArticleHandles().catch((err) => {
    console.warn("[sitemap] blog posts skipped:", err?.message || err);
    return [];
  });
  writeFileSync(out, buildXml(handles, articles), "utf-8");
  console.log(`[sitemap] wrote ${handles.length} products + ${articles.length} blog posts + ${STATIC_ROUTES.length} routes`);

  // Same handle set, in the form middleware.ts needs to tell a live product URL
  // from a deleted one. Written from the SAME fetch as the sitemap so the two can
  // never disagree about what exists. Like sitemap.xml, the committed copy is the
  // fallback when this step doesn't run.
  mkdirSync(dirname(handlesOut), { recursive: true });
  writeFileSync(handlesOut, `${JSON.stringify(handles)}\n`, "utf-8");
  console.log(`[sitemap] wrote ${handles.length} handles to src/data/product-handles.json`);
}

main().catch((err) => {
  console.warn("[sitemap] generation skipped:", err?.message || err);
  process.exit(0);
});
