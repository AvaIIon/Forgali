// Edge middleware, three jobs (DEV_CHANGES item 19, shape "c"):
//
// 1. Serve each page's REAL head in the initial HTML. Every route serves one
//    generic shell (the SPA sets title/meta/JSON-LD only after JS runs), so
//    social scrapers never see per-page tags, stale titles sit in the SERPs
//    until Google re-renders each URL, and — the expensive one — Google has
//    filed 164 Plank & Beam products under "Discovered – currently not
//    indexed" rather than spend render budget on a low-authority domain.
//    This fetches the built shell once, then splices the per-URL
//    title/description/canonical/OG/JSON-LD between the routehead markers in
//    index.html for /product/* and /category/*. Values mirror
//    what the SPA's <Seo> renders (same data modules / generated catalog data),
//    and injected tags carry data-rh="true" so react-helmet-async adopts and
//    replaces them on hydration instead of duplicating them.
//
// 2. Answer a real HTTP 404 for URLs that don't exist. Deleted product handles
//    (41 soft-404s as of 2026-08-03, all deleted Maxtrix beds) and junk
//    /category/<slug> URLs otherwise return a 200 shell that only
//    client-renders a not-found screen — Google files those as Soft 404 and
//    keeps re-crawling them. Product handles come from the generated
//    Storefront list; category slugs are a closed set that lives in the same
//    repo as the SPA's own routing, so neither can drift.
//
// 3. Keep price and stock current between deploys (src/lib/liveStock.ts): the
//    two product feeds and each product page's head/body are built with the
//    values of the last deploy, so the live ones are laid over them here.
//
// Fail-open by design, everywhere. Generated data missing or implausibly
// small, markers absent from the shell, shell fetch failing, ANY exception:
// the request passes through and serves exactly what it serves today. A
// degraded build must never 404 the live catalogue or corrupt a page.

import handles from "./src/data/product-handles.json";
import productMeta from "./src/data/product-meta.json";
import categoryProducts from "./src/data/category-products.json";
import buildId from "./src/data/build-id.json";
import { categoryInfoMap } from "./src/lib/categoryInfo";
import { cdnImage, cdnSrcSet } from "./src/lib/imageProxy";
import { faqPageJsonLd, getBedSeo } from "./src/lib/categorySeo";
import { categorySubcategories } from "./src/lib/subcategories";
import { SITE_FAQS } from "./src/lib/siteFaqs";
import { SALE_CODE_END, saleCode, saleCodeActive, saleCopy } from "./src/lib/saleCode";
import { fetchLiveCatalog, fetchLiveProduct, refreshFeed } from "./src/lib/liveStock";
import { OFFER_TERMS_JSONLD } from "./src/lib/merchantPolicy";
import { findSizeSiblings, sizeLabel } from "./src/lib/sizeSiblings";
import {
  GUIDES,
  GUIDES_INDEX_SEO,
  GUIDE_PICKS_MAX,
  GUIDE_PICKS_PER_VIEW,
  getGuide,
  guideJsonLd,
  guideShopViews,
  guidesForProduct,
  relatedLinks,
  type Guide,
} from "./src/lib/guides";
import {
  BLOG_INDEX_SEO,
  articleDescription,
  articleJsonLd,
  articlePath,
  articleTitleTag,
  blogIndexJsonLd,
  fetchBlogArticle,
  fetchBlogArticles,
  formatPostDate,
  type BlogArticle,
} from "./src/lib/blog";
import {
  ABOUT_PAGE_JSONLD,
  STATIC_PAGE_SEO,
  type StaticPagePath,
} from "./src/lib/staticPageSeo";
import { EN_MESSAGES, interpolate } from "./src/i18n/messages";
import { retiredProductTarget } from "./src/lib/retiredProducts";
import syndicatedReviewHeads from "./src/data/syndicated-review-heads.json";
import {
  REVIEWS_PAUSED,
  displaySummary,
  formatAverage,
  formatReviewDate,
  isValidReview,
  leadDescription,
  orderForDisplay,
  ratingForSnippet,
  reviewJsonLd,
  syndicatedNoteKey,
  showsIncentiveNote,
  reviewPhotos,
  reviewsFor,
  type ProductReview,
} from "./src/lib/reviews";
import {
  HERO_DESKTOP,
  HERO_DESKTOP_MEDIA,
  HERO_MOBILE,
  HERO_MOBILE_MEDIA,
} from "./src/lib/heroImage";
import {
  FR_INDEXABLE,
  HREFLANG,
  HTML_LANG,
  OG_LOCALE,
  localizePath,
  stripLocale,
  type Locale,
} from "./src/i18n/locale";

// "/" IS matched. The shell fetch below requests the origin root, so it sends
// SHELL_FETCH_HEADER and the handler passes that request straight through —
// without it, matching "/" would recurse. (/index.html can't be used instead:
// Vercel 308s it back to "/".) Before this, the homepage served the bare shell
// to every non-JS crawler: no description, no canonical, no H1, no links.
export const config = {
  matcher: [
    "/",
    // Product feeds: Google Merchant Center and Pinterest read these on their
    // own schedule, so stock has to be right between deploys too.
    "/google-feed.xml",
    "/google-merchant-feed.xml",
    "/product/:path*",
    "/category/:path*",
    // Static routes. They were left out of the original matcher and so kept
    // serving the generic shell title to every non-JS crawler — see
    // src/lib/staticPageSeo.ts for what that costs in the SERPs.
    "/shipping",
    "/returns",
    "/contact",
    "/faqs",
    "/about",
    "/warranty",
    "/safety-standards",
    "/assembly",
    "/smart-deals",
    "/privacy",
    "/terms",
    // Buying guides (src/lib/guides.ts): editorial pages whose whole point is
    // being read by crawlers, so they get head + body like the categories.
    "/guides",
    "/guides/:path*",
    // Blog (src/lib/blog.ts): posts live in Shopify, read at the edge per
    // request so crawlers and link previews get the real article.
    "/blog",
    "/blog/:path*",
    // French (src/i18n/locale.ts): same routes under /fr. The prefix is
    // stripped in the handler and the same head/body builders run; while
    // FR_INDEXABLE is false they emit noindex instead of a canonical.
    // "/fr" itself IS matched (unlike "/"): fetchShell() fetches "/", which
    // is not in this list, so there is no recursion.
    "/fr",
    "/fr/product/:path*",
    "/fr/category/:path*",
    "/fr/shipping",
    "/fr/returns",
    "/fr/contact",
    "/fr/faqs",
    "/fr/about",
    "/fr/warranty",
    "/fr/safety-standards",
    "/fr/assembly",
    "/fr/smart-deals",
    "/fr/privacy",
    "/fr/terms",
    "/fr/guides",
    "/fr/guides/:path*",
    "/fr/blog",
    "/fr/blog/:path*",
  ],
};

const SITE = "https://www.forgali.com";
const DEFAULT_IMAGE =
  "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/forgali-og-image.png?v=1787862592";

const START_MARK = "<!-- routehead:start -->";
const END_MARK = "<!-- routehead:end -->";

// Body SSR splices into the empty SPA mount point. React 18's createRoot()
// (src/main.tsx) REPLACES the container's children on first render, so
// hydration simply swaps this static content for the live app — no mismatch
// warnings, no duplicate UI. If the shell ever stops containing this exact
// string, body injection silently skips (head injection still runs).
const ROOT_MARK = '<div id="root"></div>';

// Per-build stamp shared with index.html (scripts/generate-build-id.mjs writes
// it, vite.config.ts stamps it into the shell). fetchShell() only trusts — and
// only caches — a shell carrying this exact value. Why: on 2026-11-04 a fresh
// isolate fetched "/" while the production alias was still switching
// deployments, got the PREVIOUS deployment's shell, cached it for its lifetime,
// and every page it rendered sat in the CDN for an hour pointing at a bundle
// that no longer existed — visitors got the pre-hydration HTML and no app.
// Same module-scope guard as KNOWN/META: a bad file must not crash the isolate.
const BUILD_ID: string = (() => {
  try {
    const id = (buildId as { id?: unknown })?.id;
    return typeof id === "string" ? id : "";
  } catch {
    return "";
  }
})();
const BUILD_STAMP = `name="forgali-build" content="${BUILD_ID}"`;

type ProductMeta = {
  t: string; // title
  d: string; // description, whitespace-collapsed, <=260 chars
  i: string | null; // featured image URL
  p: string | null; // first-variant price, "1234.00"
  c: string; // currency code
  a: boolean; // availableForSale (product level)
  // Card/list price fields (optional: absent in older committed fallbacks —
  // category lists just omit the price then). l = cheapest buyable variant,
  // f = prices vary so the card renders a "From" prefix. Mirrors
  // convertShopifyProduct in shopifyService.ts.
  l?: string | null;
  f?: boolean;
  // Authored Shopify seo.title / seo.description (optional: only present when
  // non-empty in Shopify). Fallback chain — absent means derive exactly the
  // strings this file produced before these fields existed.
  st?: string;
  sd?: string;
  // Body-SSR extras (all optional; see generate-feed.mjs): specs.overview when
  // it differs from d, first highlights, dimension rows as [label, value],
  // material, subcategory slug for the breadcrumb, curated related handles.
  o?: string;
  h?: string[];
  x?: string[][]; // [label, value] pairs
  m?: string;
  s?: string;
  r?: string[];
  k?: string; // SKU of the same selectedVariant() the price comes from
};

// Module scope runs OUTSIDE the handler's try/catch — a wrong-shape (but
// valid-JSON) data file would crash isolate init and 500 every matched
// request. Guard the construction itself; empty fallbacks fail open below.
const KNOWN: Set<string> = (() => {
  try {
    return new Set(Array.isArray(handles) ? (handles as string[]) : []);
  } catch {
    return new Set<string>();
  }
})();
const META: Record<string, ProductMeta> = (() => {
  try {
    return productMeta && typeof productMeta === "object" && !Array.isArray(productMeta)
      ? (productMeta as Record<string, ProductMeta>)
      : {};
  } catch {
    return {};
  }
})();

// Plain-object lookups walk the prototype chain — categoryInfoMap["constructor"]
// is truthy — so every by-key check on catalog data goes through this.
const hasOwn = (obj: object, key: string) =>
  Object.prototype.hasOwnProperty.call(obj, key);

// The catalogue sits at ~315 products. Far below that means the build-time
// Storefront fetch degraded — do nothing rather than risk 404ing real pages
// (handles) or serving heads for a sliver of the catalogue (meta).
const MIN_PLAUSIBLE_HANDLES = 200;
const HANDLES_OK = KNOWN.size >= MIN_PLAUSIBLE_HANDLES;
const META_OK = Object.keys(META).length >= MIN_PLAUSIBLE_HANDLES;

// Category -> ordered product handles, for the crawlable link lists. Same
// module-scope guard rationale as KNOWN/META above.
const CATS: Record<string, string[]> = (() => {
  try {
    return categoryProducts &&
      typeof categoryProducts === "object" &&
      !Array.isArray(categoryProducts)
      ? (categoryProducts as Record<string, string[]>)
      : {};
  } catch {
    return {};
  }
})();
const CATS_OK = (() => {
  try {
    const entries = Object.entries(CATS);
    // bedroom re-lists bunk/loft/single members, and "cat|sub" keys re-list
    // their parent's — exclude both so neither can pad a degraded build past
    // the plausibility bar. The bar is about the base catalogue being present.
    const total = entries.reduce(
      (n, [slug, l]) =>
        slug === "bedroom" || slug.includes("|") || !Array.isArray(l)
          ? n
          : n + l.length,
      0
    );
    return entries.length >= 5 && total >= MIN_PLAUSIBLE_HANDLES;
  } catch {
    return false;
  }
})();

// Reverse lookup so product bodies can link back to their own category page
// (crawl path both directions). bedroom is an aggregate — skip it so a bed
// links to its specific category.
const HANDLE_CATEGORY: Map<string, string> = (() => {
  const m = new Map<string, string>();
  try {
    for (const [slug, list] of Object.entries(CATS)) {
      // bedroom is an aggregate and "cat|sub" keys are subsets — both would
      // give a product a breadcrumb that isn't its own category page.
      if (slug === "bedroom" || slug.includes("|") || !Array.isArray(list)) continue;
      for (const h of list) if (!m.has(h)) m.set(h, slug);
    }
  } catch {
    /* empty map fails open below */
  }
  return m;
})();

// Fail-open needs failures to actually FAIL: an origin fetch that hangs would
// otherwise pin every matched request until the platform timeout. AbortSignal
// rejection lands in the caller's catch → pass-through.
const timeoutSignal = (ms: number): AbortSignal | undefined => {
  try {
    return AbortSignal.timeout(ms);
  } catch {
    return undefined;
  }
};

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

interface Head {
  title: string;
  description: string;
  /** Path (may include query), e.g. "/category/dining?subcategory=dining-tables". */
  path: string;
  image?: string;
  type?: "website" | "product";
  jsonLd?: Record<string, unknown>[];
  /** Raw tags appended after the managed ones (no data-rh: Helmet leaves them be). */
  extra?: string[];
}

// Mirrors src/components/Seo.tsx tag-for-tag. data-rh="true" hands ownership
// to react-helmet-async on hydration. twitter:site is unmanaged (Seo.tsx never
// sets it), so it keeps today's static value and no data-rh.
function renderHead(h: Head, locale: Locale): string {
  const enUrl = SITE + h.path;
  const url = SITE + localizePath(h.path, locale);
  const image = h.image ?? DEFAULT_IMAGE;
  // Same staging rule as Seo.tsx: French is noindex, no canonical, no
  // alternates until FR_INDEXABLE flips (src/i18n/locale.ts).
  const hidden = locale === "fr" && !FR_INDEXABLE;
  const lines = [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" data-rh="true"/>`,
    hidden
      ? `<meta name="robots" content="noindex, follow" data-rh="true"/>`
      : `<link rel="canonical" href="${esc(url)}" data-rh="true"/>`,
    `<meta property="og:title" content="${esc(h.title)}" data-rh="true"/>`,
    `<meta property="og:description" content="${esc(h.description)}" data-rh="true"/>`,
    `<meta property="og:type" content="${h.type ?? "website"}" data-rh="true"/>`,
    ...(hidden ? [] : [`<meta property="og:url" content="${esc(url)}" data-rh="true"/>`]),
    `<meta property="og:image" content="${esc(image)}" data-rh="true"/>`,
    `<meta property="og:locale" content="${OG_LOCALE[locale]}" data-rh="true"/>`,
    `<meta name="twitter:card" content="summary_large_image" data-rh="true"/>`,
    `<meta name="twitter:site" content="@Forgali"/>`,
    `<meta name="twitter:title" content="${esc(h.title)}" data-rh="true"/>`,
    `<meta name="twitter:description" content="${esc(h.description)}" data-rh="true"/>`,
    `<meta name="twitter:image" content="${esc(image)}" data-rh="true"/>`,
  ];
  if (!hidden && FR_INDEXABLE) {
    const frUrl = SITE + localizePath(h.path, "fr");
    lines.push(
      `<link rel="alternate" hreflang="${HREFLANG.en}" href="${esc(enUrl)}" data-rh="true"/>`,
      `<link rel="alternate" hreflang="${HREFLANG.fr}" href="${esc(frUrl)}" data-rh="true"/>`,
      `<link rel="alternate" hreflang="x-default" href="${esc(enUrl)}" data-rh="true"/>`
    );
  }
  for (const block of h.jsonLd ?? []) {
    // "<" escaped so content containing "</script>" can't break out of the tag
    // — same rule as Seo.tsx.
    lines.push(
      `<script type="application/ld+json" data-rh="true">${JSON.stringify(block).replace(/</g, "\\u003c")}</script>`
    );
  }
  lines.push(...(h.extra ?? []));
  return lines.join("\n    ");
}

/** The first few Plank & Beam reviews of a product: printed in the server
 *  HTML (productBody) and listed as `review` items in the Product JSON-LD. */
function syndicatedHeads(handle: string): ProductReview[] {
  const heads = (syndicatedReviewHeads as unknown as Record<string, unknown>)[handle];
  return hasOwn(syndicatedReviewHeads, handle) && Array.isArray(heads) ? heads.filter(isValidReview) : [];
}

// Mirrors ProductPage.tsx: title/description fallback, Product JSON-LD with
// brand Forgali, first-variant price + SKU, the shared shipping/returns terms
// (merchantPolicy.ts), and the aggregateRating the page shows (reviewJsonLd in
// src/lib/reviews.ts, which also holds the switch that takes the Plank & Beam
// ratings back out). A product with no reviews gets no rating markup at all.
function productHead(handle: string, m: ProductMeta): Head {
  const baseDescription =
    m.sd ||
    (m.d
      ? m.d.slice(0, 160)
      : `${m.t}: solid wood furniture with free shipping from Forgali.`);
  // Led by the rating when the product has enough reviews (ProductPage.tsx
  // builds the same string).
  const snippetRating = ratingForSnippet(handle);
  const description = snippetRating
    ? leadDescription(interpolate(EN_MESSAGES["reviews.metaLead"], snippetRating), baseDescription)
    : baseDescription;
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: m.t,
    ...(m.i ? { image: [m.i] } : {}),
    // The page's own JSON-LD uses the raw description with no fallback —
    // mirror that (an empty description stays empty, never the title).
    description: m.d,
    brand: { "@type": "Brand", name: "Forgali" },
    ...(m.k ? { sku: m.k } : {}),
    ...(m.p
      ? {
          offers: {
            "@type": "Offer",
            url: `${SITE}/product/${handle}`,
            priceCurrency: m.c,
            price: m.p,
            availability: m.a
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            ...OFFER_TERMS_JSONLD,
          },
        }
      : {}),
    ...reviewJsonLd(handle, syndicatedHeads(handle)),
  };
  return {
    title: m.st || `${m.t} | Forgali`,
    description,
    path: `/product/${handle}`,
    image: m.i ?? undefined,
    type: "product",
    jsonLd: [jsonLd],
  };
}

// Mirrors CategoryPage.tsx: rich per-page SEO with graceful fallback to the
// generic category info; self-canonical subcategory URL ONLY when that
// subcategory has dedicated SEO, else canonical to the parent.
function categoryHead(category: string, subcategory: string | null): Head {
  const info = categoryInfoMap[category]; // caller has hasOwn-gated `category`
  const bedSeo = getBedSeo(category, subcategory);
  const path =
    subcategory && bedSeo
      ? `/category/${category}?subcategory=${subcategory}`
      : `/category/${category}`;
  // Mirrors CategoryPage's own <Seo jsonLd>: FAQPage only where the page
  // actually renders that Q&A, so the markup never describes absent content.
  const faqs = bedSeo?.faqs;
  return {
    title: bedSeo?.seoTitle ?? `${info.title} | Forgali`,
    description: bedSeo?.seoDescription ?? info.description,
    path,
    jsonLd: faqs?.length ? [faqPageJsonLd(faqs)] : undefined,
  };
}

// ---------------------------------------------------------------------------
// Body SSR (DEV_CHANGES item 19, body half). Crawlers see real content and a
// real link graph instead of an empty shell — the fix for the 164 P&B products
// filed under "Discovered – currently not indexed". Content mirrors what the
// hydrated page renders (same titles, same prices, same copy modules); markup
// is deliberately plain inline-styled HTML because the app's utility CSS can't
// be relied on for markup it never generated. Visible only until React mounts.
// ---------------------------------------------------------------------------

const money = (p: string): string => {
  const n = Number(p);
  return Number.isFinite(n)
    ? `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CAD`
    : "";
};

const TRUST_LINE =
  "Free shipping · 30-day returns · 5-year limited warranty";

// `subcategory` renders the filtered subset under that subcategory's own copy —
// never the parent's list, which is why the subcategory views shipped body-less
// in the first place. The caller only passes one through when it has dedicated
// SEO (so the page self-canonicals) AND the generator emitted its members.
function categoryBody(category: string, subcategory: string | null): string | null {
  const key = subcategory ? `${category}|${subcategory}` : category;
  if (!CATS_OK || !META_OK || !hasOwn(CATS, key)) return null;
  const list = CATS[key];
  if (!Array.isArray(list) || !list.length) return null;
  const info = categoryInfoMap[category]; // caller has hasOwn-gated `category`
  const seo = getBedSeo(category, subcategory);
  // A subcategory body without its own copy would inherit the parent's H1 and
  // lead — the exact title/content contradiction this guard exists to prevent.
  if (subcategory && !seo) return null;

  const items = list
    .filter((h) => hasOwn(META, h))
    .map((h) => {
      const m = META[h];
      // Card price (cheapest buyable, "From" when prices vary) — NOT m.p, which
      // is the PDP's auto-selected variant and disagrees with the hydrated grid
      // on ~30% of products.
      const price = m.l ? ` · ${m.f ? "From " : ""}${money(m.l)}` : "";
      return `<li style="margin:6px 0;"><a href="/product/${esc(h)}" style="text-decoration:underline;">${esc(m.t)}</a>${esc(price)}</li>`;
    });
  if (!items.length) return null;

  const intro = (seo?.intro ?? "")
    .split("\n\n")
    .filter(Boolean)
    .map((p) => `<p style="margin:12px 0;line-height:1.6;">${esc(p)}</p>`)
    .join("");

  // Editorial internal links, in the copy rather than in a filter widget. The
  // subcategory pages rank worst on the site and had no in-content inbound link
  // anywhere — the tabs are rendered by JS, so a crawler never saw one.
  const sections = (seo?.sections ?? [])
    .map((s) => {
      const links = s.links?.length
        ? `<p style="margin:12px 0;">${s.links
            .map(
              (l) =>
                `<a href="${esc(l.href)}" style="text-decoration:underline;">${esc(l.label)}</a>`
            )
            .join(" · ")}</p>`
        : "";
      return [
        `<h2 style="font-size:1.35rem;font-weight:700;margin:28px 0 8px;">${esc(s.h2)}</h2>`,
        `<p style="margin:0 0 8px;line-height:1.6;">${esc(s.body)}</p>`,
        links,
      ].join("\n");
    })
    .join("\n");

  const faqs = seo?.faqs?.length
    ? [
        `<h2 style="font-size:1.35rem;font-weight:700;margin:32px 0 8px;">Frequently Asked Questions</h2>`,
        ...seo.faqs.map(
          (f) =>
            `<h3 style="font-size:1.05rem;font-weight:700;margin:20px 0 4px;">${esc(f.q)}</h3>\n<p style="margin:0;line-height:1.6;">${esc(f.a)}</p>`
        ),
      ].join("\n")
    : "";

  // Crawl paths between the parent and its filtered views, both directions.
  // Subcategory pages get their siblings plus a link up; the parent gets the
  // full set of children it otherwise only exposes through JS-rendered tabs.
  const siblings = hasOwn(categorySubcategories, category)
    ? categorySubcategories[category]
        .filter((s) => s.slug !== subcategory && hasOwn(CATS, `${category}|${s.slug}`))
        .map(
          (s) =>
            `<a href="/category/${esc(category)}?subcategory=${esc(s.slug)}" style="text-decoration:underline;">${esc(s.name)}</a>`
        )
    : [];
  const nav = siblings.length
    ? `<p style="margin:24px 0 0;">Browse by type: ${siblings.join(" · ")}</p>`
    : "";

  const parentInfo = categoryInfoMap[category];
  const crumb = subcategory
    ? ` › <a href="/category/${esc(category)}" style="text-decoration:underline;">${esc(parentInfo.title)}</a>`
    : "";

  return [
    `<div style="max-width:1100px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<p style="margin:0 0 16px;"><a href="/" style="text-decoration:underline;">Forgali</a>${crumb} · ${esc(TRUST_LINE)}</p>`,
    `<h1 style="font-size:2rem;font-weight:700;margin:0 0 8px;">${esc(seo?.h1 ?? info.title)}</h1>`,
    `<p style="margin:0 0 20px;line-height:1.6;">${esc(seo?.lead ?? info.description)}</p>`,
    `<ul style="list-style:disc;padding-left:20px;margin:0 0 24px;">`,
    ...items,
    `</ul>`,
    intro,
    sections,
    faqs,
    nav,
    `</div>`,
  ].join("\n");
}

// Price as the category cards show it (cheapest buyable, "From" when prices
// vary) — for the related-product and guide link lists.
const cardPrice = (m: ProductMeta): string =>
  m.l ? ` · ${m.f ? "From " : ""}${money(m.l)}` : "";

function productLinkList(handles: string[]): string {
  const items = handles
    .filter((h) => hasOwn(META, h))
    .map(
      (h) =>
        `<li style="margin:6px 0;"><a href="/product/${esc(h)}" style="text-decoration:underline;">${esc(META[h].t)}</a>${esc(cardPrice(META[h]))}</li>`
    );
  return items.length
    ? `<ul style="list-style:disc;padding-left:20px;margin:0 0 24px;">${items.join("")}</ul>`
    : "";
}

const H2 = `style="font-size:1.25rem;font-weight:700;margin:24px 0 8px;"`;

// Mirrors ProductPage + ProductInfoTabs: breadcrumb with the subcategory hop,
// the Description tab's text, the Details tab's dimension rows and highlights,
// and the cross-sell block. Before this the pre-hydration body stopped at a
// 500-character description — half of most products' copy, and none of the
// Details tab — which is all a crawler that defers rendering ever saw.
// Other sizes of the same design are separate products (src/lib/sizeSiblings.ts);
// the hydrated page shows them as a size row, this body as plain links.
const SIZE_INPUTS = Object.keys(META).map((h) => ({
  handle: h,
  title: META[h].t,
  category: HANDLE_CATEGORY.get(h) ?? null,
}));

function productBody(handle: string, m: ProductMeta): string | null {
  const found = HANDLE_CATEGORY.get(handle);
  const cat = found !== undefined && hasOwn(categoryInfoMap, found) ? found : null;
  // The subcategory hop only renders for a view that has products (the tabs'
  // own guard), so it can never point at a URL that now redirects.
  const sub =
    cat && m.s && hasOwn(CATS, `${cat}|${m.s}`) && hasOwn(categorySubcategories, cat)
      ? categorySubcategories[cat].find((s) => s.slug === m.s)
      : undefined;
  const crumb = cat
    ? ` › <a href="/category/${esc(cat)}" style="text-decoration:underline;">${esc(categoryInfoMap[cat].title)}</a>` +
      (sub
        ? ` › <a href="/category/${esc(cat)}?subcategory=${esc(sub.slug)}" style="text-decoration:underline;">${esc(sub.name)}</a>`
        : "")
    : "";
  // Sized, not original. This <img> renders at 480px but sat in the SSR HTML
  // with the raw Shopify URL, so the preload scanner pulled a 690KB original
  // ~80ms into the load — before the bundle even ran — and it competed with
  // the gallery image the shopper actually looks at. og:image above keeps the
  // full-size URL, which is what social scrapers want.
  const img = m.i
    ? `<img src="${esc(cdnImage(m.i, 600))}" srcset="${esc(cdnSrcSet(m.i, [480, 600, 960]) ?? "")}"` +
      ` sizes="480px" alt="${esc(m.t)}" fetchpriority="high"` +
      ` style="max-width:100%;width:480px;height:auto;margin:0 0 16px;"/>`
    : "";
  const price = m.p
    ? `<p style="margin:0 0 8px;font-size:1.25rem;font-weight:700;">${esc(money(m.p))}</p>`
    : "";
  const stock = `<p style="margin:0 0 16px;">${m.a ? "In stock" : "Out of stock"}. Ships free.</p>`;
  const siblings = findSizeSiblings({ handle, title: m.t, category: HANDLE_CATEGORY.get(handle) ?? null }, SIZE_INPUTS);
  const sizes = siblings.length
    ? `<p style="margin:0 0 16px;">${esc(EN["pdp.alsoAvailableIn"])}: ${siblings
        .map((s) =>
          s.handle === handle
            ? `<strong>${esc(sizeLabel(s.size, "en"))}</strong>`
            : `<a href="/product/${esc(s.handle)}" style="text-decoration:underline;">${esc(sizeLabel(s.size, "en"))}</a>`
        )
        .join(" · ")}</p>`
    : "";
  // Description tab: specs.overview when authored, else the Shopify
  // description. Newlines render as line breaks there.
  const text = m.o ?? m.d;
  const desc = text
    ? `<h2 ${H2}>${esc(EN["pdp.tabDescription"])}</h2>` +
      text
        .split("\n")
        .filter(Boolean)
        .map((p) => `<p style="margin:0 0 12px;line-height:1.6;">${esc(p)}</p>`)
        .join("")
    : "";
  // Details tab: dimension rows (then material) beside the highlights.
  const rows: string[][] = [...(m.x ?? []), ...(m.m ? [[EN["pdp.material"], m.m]] : [])];
  const details =
    rows.length || m.h?.length
      ? `<h2 ${H2}>${esc(EN["pdp.tabDetails"])}</h2>` +
        (rows.length
          ? `<dl style="margin:0 0 16px;">${rows
              .map(
                ([k, v]) =>
                  `<div style="display:flex;gap:16px;padding:6px 0;border-bottom:1px solid #e5e7eb;"><dt style="font-weight:600;min-width:140px;">${esc(k)}</dt><dd style="margin:0;">${esc(v)}</dd></div>`
              )
              .join("")}</dl>`
          : "") +
        (m.h?.length
          ? `<ul style="list-style:disc;padding-left:20px;margin:0 0 16px;">${m.h
              .map((h) => `<li style="margin:6px 0;line-height:1.6;">${esc(h)}</li>`)
              .join("")}</ul>`
          : "")
      : "";
  // Cross-sells, ProductPage's precedence: the curated custom.related_products
  // set ("Complete the Room"), else the first four other products in the
  // category ("You May Also Like"). The fallback reads CATS (available-first)
  // while the hydrated page reads catalog order, so the four can differ when
  // the category has out-of-stock items.
  const curated = (m.r ?? []).filter((h) => hasOwn(META, h));
  const fallback =
    cat && CATS_OK && hasOwn(CATS, cat) ? CATS[cat].filter((h) => h !== handle).slice(0, 4) : [];
  const related = curated.length
    ? `<h2 ${H2}>${esc(EN["pdp.completeRoom"])}</h2><p style="margin:0 0 8px;">${esc(EN["pdp.completeRoomLead"])}</p>${productLinkList(curated)}`
    : fallback.length
      ? `<h2 ${H2}>${esc(EN["pdp.youMayAlsoLike"])}</h2>${productLinkList(fallback)}`
      : "";
  // Buying guides (src/lib/guides.ts): the same list ProductPage renders. Keyed
  // by m.s, which generate-feed.mjs resolves with the tabs' matcher — the same
  // matcher the hydrated page uses for its breadcrumb subcategory.
  const guides = guidesForProduct(cat, m.s ?? null);
  const guideLinks = guides.length
    ? `<h2 ${H2}>${esc(EN["pdp.buyingGuides"])}</h2><ul style="list-style:disc;padding-left:20px;margin:0 0 16px;">${guides
        .map(
          (g) =>
            `<li style="margin:6px 0;"><a href="/guides/${esc(g.slug)}" style="text-decoration:underline;">${esc(g.h1)}</a></li>`
        )
        .join("")}</ul>`
    : "";
  // Customer reviews (ProductReviews.tsx), so crawlers that never run the
  // JavaScript still read them: Forgali's own in full, then the first few of
  // the Plank & Beam reviews the hydrated page loads, each labelled with its
  // source. The counts are the page's own (displaySummary).
  const syndicated = syndicatedHeads(handle);
  const reviewList = REVIEWS_PAUSED ? [] : orderForDisplay([...reviewsFor(handle), ...syndicated]);
  const reviewSummary = displaySummary(handle);
  const reviewCount = reviewList.length ? reviewSummary.count : 0;
  const ratingLine = reviewCount
    ? `<p style="margin:0 0 8px;"><a href="#reviews" style="text-decoration:underline;">${esc(
        interpolate(EN[reviewCount === 1 ? "reviews.summaryOne" : "reviews.summaryMany"], {
          average: formatAverage(reviewSummary.average),
          count: reviewCount,
        })
      )}</a></p>`
    : "";
  // Nothing at all while reviews are paused (REVIEWS_PAUSED in src/lib/reviews.ts).
  const reviewsHtml = REVIEWS_PAUSED ? "" :
    `<h2 id="reviews" ${H2}>${esc(EN["reviews.heading"])}</h2>` +
    (reviewList.length
      ? `<p style="margin:0 0 12px;">${esc(formatAverage(reviewSummary.average))} ${esc(EN["reviews.outOf5"])}. ${esc(
          reviewCount === 1
            ? EN["reviews.basedOnOne"]
            : interpolate(EN["reviews.basedOnMany"], { count: reviewCount })
        )}.${syndicated.length && syndicatedNoteKey(handle) ? ` ${esc(EN[syndicatedNoteKey(handle)!])}` : ""}</p>` +
        reviewList
          .map(
            (r) =>
              `<article style="padding:12px 0;border-bottom:1px solid #e5e7eb;">` +
              `<p style="margin:0 0 4px;font-weight:600;">${esc(interpolate(EN["reviews.ratingLabel"], { rating: r.rating }))}${r.title ? `: ${esc(r.title)}` : ""}</p>` +
              `<p style="margin:0 0 8px;font-size:0.875rem;">${esc(r.author)}${r.location ? `, ${esc(r.location)}` : ""} · <time datetime="${esc(r.date)}">${esc(formatReviewDate(r.date, "en"))}</time>${r.verified ? ` · ${esc(EN["reviews.verified"])}` : ""}</p>` +
              (r.purchased ? `<p style="margin:0 0 8px;font-size:0.875rem;">${esc(EN["reviews.purchased"])} ${esc(r.purchased)}</p>` : "") +
              r.body
                .split("\n")
                .filter(Boolean)
                .map((p) => `<p style="margin:0 0 8px;line-height:1.6;">${esc(p)}</p>`)
                .join("") +
              (reviewPhotos(r).length
                ? `<p style="margin:0 0 8px;">${reviewPhotos(r)
                    .map(
                      (ph) =>
                        `<a href="${esc(ph.url)}" rel="nofollow noopener"><img src="${esc(ph.thumb)}" alt="${esc(
                          interpolate(EN["reviews.photoAlt"], { author: r.author, name: m.t })
                        )}" width="96" height="96" loading="lazy" referrerpolicy="no-referrer" style="width:96px;height:96px;object-fit:cover;border-radius:8px;margin:0 8px 0 0;"></a>`
                    )
                    .join("")}</p>`
                : "") +
              (showsIncentiveNote(r) ? `<p style="margin:0 0 8px;font-size:0.8rem;">${esc(EN["reviews.incentivized"])}</p>` : "") +
              (r.reply
                ? `<p style="margin:0 0 4px;font-weight:600;font-size:0.875rem;">${esc(EN["reviews.replyFrom"])}</p><p style="margin:0 0 8px;line-height:1.6;">${esc(r.reply.body)}</p>`
                : "") +
              `</article>`
          )
          .join("")
      : `<p style="margin:0 0 12px;line-height:1.6;">${esc(EN["reviews.empty"])}</p>`);
  return [
    `<div style="max-width:800px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<p style="margin:0 0 16px;"><a href="/" style="text-decoration:underline;">${esc(EN["pdp.home"])}</a>${crumb}</p>`,
    `<h1 style="font-size:1.75rem;font-weight:700;margin:0 0 8px;">${esc(m.t)}</h1>`,
    ratingLine,
    price,
    stock,
    sizes,
    img,
    desc,
    details,
    reviewsHtml,
    guideLinks,
    related,
    `<p style="margin:0;">${esc(TRUST_LINE)}</p>`,
    `</div>`,
  ].join("\n");
}

// Same rule as GuidePage.tsx: the first GUIDE_PICKS_PER_VIEW products of each
// view the guide links to, GUIDE_PICKS_MAX in all.
function guidePicks(g: Guide): string[] {
  if (!CATS_OK) return [];
  const out: string[] = [];
  for (const v of guideShopViews(g)) {
    const key = `${v.category}|${v.subcategory}`;
    if (!hasOwn(CATS, key)) continue;
    let n = 0;
    for (const h of CATS[key]) {
      if (n >= GUIDE_PICKS_PER_VIEW) break;
      if (out.includes(h)) continue;
      out.push(h);
      n++;
      if (out.length >= GUIDE_PICKS_MAX) return out;
    }
  }
  return out;
}

// Static routes: exact head from the shared table, plus a body of the page's
// own facts. /faqs gets the real Q&A and FAQPage schema rather than a summary —
// those answers (including the live phone number and the "no showroom" denial
// that exist to contradict the stale Design Centre citations) are what AI
// fetchers quote, and none of them ran the JavaScript that rendered it.
function staticHead(path: StaticPagePath): Head {
  const p = STATIC_PAGE_SEO[path];
  return {
    title: p.title,
    description: p.description,
    path: p.path,
    jsonLd:
      path === "/faqs"
        ? [faqPageJsonLd(SITE_FAQS.map((f) => ({ q: f.question, a: f.answer })))]
        : path === "/about"
          ? ABOUT_PAGE_JSONLD
          : undefined,
  };
}

function staticBody(path: StaticPagePath): string | null {
  const p = STATIC_PAGE_SEO[path];
  const blocks: string[] = [];

  if (path === "/faqs") {
    for (const f of SITE_FAQS) {
      blocks.push(
        `<h2 style="font-size:1.15rem;font-weight:700;margin:24px 0 4px;">${esc(f.question)}</h2>`,
        `<p style="margin:0;line-height:1.6;">${esc(f.answer)}</p>`
      );
    }
  } else if (path === "/about") {
    // The real page, section for section, from the same dictionary strings
    // AboutPage.tsx renders. The old five-bullet summary never mentioned
    // Forgali Design Centre, so the one page that tells that story did not
    // tell it to crawlers.
    const M = EN_MESSAGES;
    const h2 = (s: string) =>
      `<h2 style="font-size:1.35rem;font-weight:700;margin:32px 0 8px;">${esc(s)}</h2>`;
    const h3 = (s: string) =>
      `<h3 style="font-size:1.05rem;font-weight:700;margin:16px 0 4px;">${esc(s)}</h3>`;
    const para = (html: string) => `<p style="margin:0 0 12px;line-height:1.6;">${html}</p>`;
    const link = (href: string, label: string) =>
      `<a href="${href}" style="text-decoration:underline;">${esc(label)}</a>`;
    blocks.push(
      h2(M["about.storyTitle"]),
      para(esc(M["about.story1"])),
      para(esc(M["about.story2"])),
      h2(M["about.carryTitle"]),
      para(esc(M["about.carryLead"]))
    );
    const carry = [
      ["about.carry1Title", "about.carry1Body", "/category/bunk-beds", "about.carry1Cta"],
      ["about.carry2Title", "about.carry2Body", "/category/dining", "about.carry2Cta"],
      ["about.carry3Title", "about.carry3Body", "/category/accessories", "about.carry3Cta"],
    ] as const;
    for (const [title, body, href, cta] of carry) {
      blocks.push(h3(M[title]), para(`${esc(M[body])} ${link(href, M[cta])}`));
    }
    blocks.push(h2(M["about.buildTitle"]), para(esc(M["about.buildLead"])));
    for (const n of [1, 2, 3, 4, 5, 6] as const) {
      blocks.push(h3(M[`about.spec${n}Title`]), para(esc(M[`about.spec${n}Body`])));
    }
    blocks.push(
      para(
        `${esc(M["about.safetyMore1"])} ${link("/safety-standards", M["footer.safetyStandards"])}${esc(M["about.safetyMore2"])}`
      ),
      h2(M["about.howTitle"]),
      para(esc(M["about.howLead"]))
    );
    const how = [
      [1, "/shipping"],
      [2, "/shipping"],
      [3, "/assembly"],
      [4, "/returns"],
      [5, "/warranty"],
    ] as const;
    for (const [n, href] of how) {
      blocks.push(
        h3(M[`about.how${n}Title`]),
        para(`${esc(M[`about.how${n}Body`])} ${link(href, M[`about.how${n}Link`])}`)
      );
    }
    blocks.push(
      h2(M["about.findTitle"]),
      para(esc(M["about.findBody"])),
      para(
        `<a href="mailto:support@forgali.com" style="text-decoration:underline;">support@forgali.com</a>. ${esc(M["about.respond"])} ${link("/contact", "Contact Forgali")}`
      ),
      h3(M["about.noteTitle"]),
      para(
        `${esc(M["about.noteBody"])} <a href="mailto:support@forgali.com" style="text-decoration:underline;">support@forgali.com</a>.`
      )
    );
  } else if (
    path === "/shipping" ||
    path === "/returns" ||
    path === "/warranty" ||
    path === "/assembly" ||
    path === "/safety-standards" ||
    path === "/smart-deals"
  ) {
    // The page's own text, from the same dictionary strings the component
    // renders. The old three-bullet summaries left these pages at 40 to 80
    // words for anything that does not run JavaScript, and /smart-deals with
    // no body or H1 at all.
    const M = EN_MESSAGES;
    const h2 = (s: string) =>
      `<h2 style="font-size:1.35rem;font-weight:700;margin:32px 0 8px;">${esc(s)}</h2>`;
    const para = (html: string) => `<p style="margin:0 0 12px;line-height:1.6;">${html}</p>`;
    const link = (href: string, label: string) =>
      `<a href="${href}" style="text-decoration:underline;">${esc(label)}</a>`;
    const mail = `<a href="mailto:support@forgali.com" style="text-decoration:underline;">support@forgali.com</a>`;
    const list = (items: string[]) =>
      `<ul style="list-style:disc;padding-left:20px;margin:0 0 16px;">${items
        .map((i) => `<li style="margin:6px 0;line-height:1.6;">${i}</li>`)
        .join("")}</ul>`;
    if (path === "/shipping") {
      blocks.push(
        para(esc(M["shipping.card1Body"])),
        h2(M["shipping.card2Title"]),
        para(esc(M["shipping.card2Body"])),
        h2(M["shipping.card3Title"]),
        para(esc(M["shipping.card3Body"])),
        h2(M["shipping.card4Title"]),
        para(esc(M["shipping.card4Body"])),
        h2(M["shipping.timesTitle"]),
        para(esc(M["shipping.times1"])),
        para(esc(M["shipping.times2"])),
        h2(M["shipping.questionsTitle"]),
        para(
          `${esc(M["shipping.questions1"])} ${mail}${esc(M["shipping.questions2"])} ${link("/returns", M["shipping.returnsPolicyLink"])}.`
        )
      );
    } else if (path === "/returns") {
      blocks.push(
        h2(M["returns.changesTitle"]),
        para(
          `${esc(M["returns.changes1a"])}<strong>${esc(M["returns.changes1b"])}</strong>${esc(M["returns.changes1c"])}`
        ),
        para(esc(M["returns.changes2"])),
        h2(M["returns.thirtyTitle"]),
        para(
          `${esc(M["returns.thirty1a"])}<strong>${esc(M["returns.thirtyStrong1"])}</strong>${esc(M["returns.thirty1b"])}<strong>${esc(M["returns.thirtyStrong2"])}</strong>${esc(M["returns.thirty1c"])}`
        ),
        list([
          `${esc(M["returns.step1a"])} ${mail}${esc(M["returns.step1b"])}`,
          esc(M["returns.step2"]),
          esc(M["returns.step3"]),
        ]),
        para(esc(M["returns.refund"])),
        h2(M["returns.damagedTitle"]),
        para(
          `${esc(M["returns.damaged1"])}<strong>${esc(M["returns.damagedStrong"])}</strong>${esc(M["returns.damaged2"])}`
        ),
        h2(M["returns.missingTitle"]),
        para(esc(M["returns.missingBody"])),
        para(
          `${link("/shipping", M["returns.shippingLink"])} · ${link("/warranty", M["returns.warrantyLink"])}`
        )
      );
    } else if (path === "/warranty") {
      blocks.push(
        h2(M["warranty.limited"]),
        para(esc(M["warranty.body"])),
        h2(M["warranty.covered"]),
        list([M["warranty.covered1"], M["warranty.covered2"], M["warranty.covered3"]].map(esc)),
        h2(M["warranty.notCovered"]),
        list(
          [
            M["warranty.notCovered1"],
            M["warranty.notCovered2"],
            M["warranty.notCovered3"],
            M["warranty.notCovered4"],
          ].map(esc)
        ),
        h2(M["warranty.claim"]),
        para(esc(M["warranty.claimBody"]))
      );
    } else if (path === "/assembly") {
      for (const n of [1, 2, 3, 4, 5] as const) {
        blocks.push(h2(M[`assembly.tip${n}Title`]), para(esc(M[`assembly.tip${n}Text`])));
      }
      blocks.push(
        h2(M["assembly.instructionsTitle"]),
        para(`${esc(M["assembly.instructions1"])} ${mail} ${esc(M["assembly.instructions2"])}`),
        para(
          `${esc(M["assembly.missing1"])} ${link("/returns", M["assembly.returnsLink"])}${esc(M["assembly.missing2"])}`
        ),
        h2(M["assembly.safeTitle"]),
        para(
          `${esc(M["assembly.safe1"])} ${link("/safety-standards", M["footer.safetyStandards"])}${esc(M["assembly.safe2"])}`
        )
      );
    } else if (path === "/safety-standards") {
      blocks.push(
        h2(M["safety.certTitle"]),
        para(esc(M["safety.certBody"])),
        h2(M["safety.hcTitle"]),
        para(esc(M["safety.hcBody"])),
        h2(M["safety.vocTitle"]),
        para(esc(M["safety.vocBody"])),
        h2(M["safety.structTitle"]),
        para(esc(M["safety.structBody"])),
        h2(M["safety.guardTitle"]),
        para(esc(M["safety.guardBody"])),
        h2(M["safety.tipsTitle"]),
        list(
          [M["safety.tip1"], M["safety.tip2"], M["safety.tip3"], M["safety.tip4"], M["safety.tip5"]].map(esc)
        )
      );
    } else {
      // /smart-deals: the sale grid is live Shopify data the edge does not
      // hold, so the body is the page's heading and lead plus the same three
      // room links the page ends each group with.
      blocks.push(
        list([
          link("/category/dining", M["nav.dining"]),
          link("/category/living", M["nav.living"]),
          link("/category/bedroom", M["nav.bedroom"]),
        ])
      );
    }
  } else if (p.facts?.length) {
    blocks.push(`<ul style="list-style:disc;padding-left:20px;margin:0 0 24px;">`);
    for (const fact of p.facts) {
      blocks.push(`<li style="margin:8px 0;line-height:1.6;">${esc(fact)}</li>`);
    }
    blocks.push(`</ul>`);
  }
  // Nothing page-specific to say (policy prose lives in the component) — the
  // head fix alone is the win there; don't ship an empty-looking body.
  if (!blocks.length) return null;

  return [
    `<div style="max-width:800px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<p style="margin:0 0 16px;"><a href="/" style="text-decoration:underline;">Forgali</a> · ${esc(TRUST_LINE)}</p>`,
    `<h1 style="font-size:2rem;font-weight:700;margin:0 0 8px;">${esc(p.h1)}</h1>`,
    `<p style="margin:0 0 20px;line-height:1.6;">${esc(p.lead)}</p>`,
    ...blocks,
    `</div>`,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Buying guides (src/lib/guides.ts). Same contract as categoryBody: plain
// inline-styled HTML mirroring exactly what GuidePage renders.
// ---------------------------------------------------------------------------
function guideHead(g: Guide): Head {
  return {
    title: g.title,
    description: g.description,
    path: `/guides/${g.slug}`,
    jsonLd: guideJsonLd(g),
  };
}

function guideBody(g: Guide): string {
  const sections = g.sections
    .map((s) => {
      const paras = s.paragraphs
        .map((p) => `<p style="margin:0 0 12px;line-height:1.6;">${esc(p)}</p>`)
        .join("\n");
      const bullets = s.bullets?.length
        ? `<ul style="list-style:disc;padding-left:20px;margin:0 0 12px;">${s.bullets
            .map((b) => `<li style="margin:4px 0;line-height:1.6;">${esc(b)}</li>`)
            .join("")}</ul>`
        : "";
      const links = s.links?.length
        ? `<p style="margin:0 0 12px;">${s.links
            .map((l) => `<a href="${esc(l.href)}" style="text-decoration:underline;">${esc(l.label)}</a>`)
            .join(" · ")}</p>`
        : "";
      return [
        `<h2 style="font-size:1.35rem;font-weight:700;margin:28px 0 8px;">${esc(s.h2)}</h2>`,
        paras,
        bullets,
        links,
      ].join("\n");
    })
    .join("\n");
  const faqs = g.faqs.length
    ? [
        `<h2 style="font-size:1.35rem;font-weight:700;margin:32px 0 8px;">Frequently Asked Questions</h2>`,
        ...g.faqs.map(
          (f) =>
            `<h3 style="font-size:1.05rem;font-weight:700;margin:20px 0 4px;">${esc(f.q)}</h3>\n<p style="margin:0;line-height:1.6;">${esc(f.a)}</p>`
        ),
      ].join("\n")
    : "";
  const shop = relatedLinks(g);
  // Category links, then the actual pieces — until now a guide linked to no
  // product at all, so the products it was written to sell got no link from it.
  const shopHtml = shop.length
    ? `<h2 style="font-size:1.2rem;font-weight:700;margin:32px 0 8px;">Shop the pieces in this guide</h2>\n<p style="margin:0 0 12px;">${shop
        .map((l) => `<a href="${esc(l.href)}" style="text-decoration:underline;">${esc(l.label)}</a>`)
        .join(" · ")}</p>\n${productLinkList(guidePicks(g))}`
    : "";
  const others = GUIDES.filter((o) => o.slug !== g.slug)
    .slice(0, 4)
    .map((o) => `<li style="margin:4px 0;"><a href="/guides/${esc(o.slug)}" style="text-decoration:underline;">${esc(o.h1)}</a></li>`)
    .join("");
  return [
    `<div style="max-width:800px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<p style="margin:0 0 16px;"><a href="/" style="text-decoration:underline;">Forgali</a> › <a href="/guides" style="text-decoration:underline;">Buying Guides</a> · ${esc(TRUST_LINE)}</p>`,
    `<h1 style="font-size:2rem;font-weight:700;margin:0 0 8px;">${esc(g.h1)}</h1>`,
    `<p style="margin:0 0 20px;line-height:1.6;">${esc(g.lead)}</p>`,
    sections,
    faqs,
    shopHtml,
    `<h2 style="font-size:1.2rem;font-weight:700;margin:32px 0 8px;">More buying guides</h2><ul style="list-style:disc;padding-left:20px;margin:0;">${others}</ul>`,
    `<p style="font-size:0.8rem;margin:24px 0 0;">Last updated ${esc(g.updated)}.</p>`,
    `</div>`,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Blog (src/lib/blog.ts). The posts live in Shopify, not in this repo, so
// these are the only routes that read the Storefront API at the edge: one
// short-budget request per page view, and the response is CDN-cached like
// every other rewritten page. A failed read falls through to the plain shell,
// which the SPA fills from the same query; only Shopify's own "no such
// article" answer becomes a real 404. Same contract as guideBody otherwise:
// plain inline-styled HTML mirroring what the pages render.
// ---------------------------------------------------------------------------
const BLOG_FETCH_MS = 2500;

function blogIndexHead(locale: Locale): Head {
  const s = BLOG_INDEX_SEO[locale];
  return { title: s.title, description: s.description, path: s.path, jsonLd: blogIndexJsonLd(locale) };
}

function blogIndexBody(posts: BlogArticle[], locale: Locale): string {
  const s = BLOG_INDEX_SEO[locale];
  const items = posts.length
    ? `<ul style="list-style:none;padding:0;margin:0;">${posts
        .map((p) => {
          const img = p.image
            ? `<img src="${esc(cdnImage(p.image.url, 800))}" alt="${esc(p.image.alt || p.title)}" loading="lazy" style="max-width:100%;height:auto;border-radius:8px;margin:0 0 8px;">`
            : "";
          const excerpt = p.excerpt ? `<p style="margin:0;line-height:1.6;">${esc(p.excerpt)}</p>` : "";
          return `<li style="margin:0 0 28px;">${img}<p style="font-size:0.8rem;margin:0 0 4px;">${esc(formatPostDate(p.publishedAt, locale))}</p><h2 style="font-size:1.2rem;font-weight:700;margin:0 0 6px;"><a href="${esc(articlePath(p))}" style="text-decoration:underline;">${esc(p.title)}</a></h2>${excerpt}</li>`;
        })
        .join("\n")}</ul>`
    : `<p style="margin:0 0 12px;line-height:1.6;">${esc(EN_MESSAGES["blog.empty"])} ${esc(EN_MESSAGES["blog.emptyGuides"])}</p>\n<p style="margin:0;"><a href="/guides" style="text-decoration:underline;">${esc(EN_MESSAGES["blog.emptyCta"])}</a></p>`;
  return [
    `<div style="max-width:960px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<h1 style="font-size:2rem;font-weight:700;margin:0 0 8px;">${esc(s.h1)}</h1>`,
    `<p style="margin:0 0 24px;line-height:1.6;">${esc(s.lead)}</p>`,
    items,
    `</div>`,
  ].join("\n");
}

function blogPostHead(a: BlogArticle): Head {
  return {
    title: articleTitleTag(a),
    description: articleDescription(a),
    path: articlePath(a),
    image: a.image?.url,
    jsonLd: articleJsonLd(a),
  };
}

function blogPostBody(a: BlogArticle, others: BlogArticle[], locale: Locale): string {
  const byline = [formatPostDate(a.publishedAt, locale), a.author ? interpolate(EN_MESSAGES["blog.by"], { name: a.author }) : ""]
    .filter(Boolean)
    .join(" · ");
  const img = a.image
    ? `<img src="${esc(cdnImage(a.image.url, 1200))}" alt="${esc(a.image.alt || a.title)}"${a.image.width ? ` width="${a.image.width}"` : ""}${a.image.height ? ` height="${a.image.height}"` : ""} style="max-width:100%;height:auto;border-radius:8px;margin:0 0 24px;">`
    : "";
  const more = others
    .filter((o) => o.handle !== a.handle)
    .slice(0, 4)
    .map((o) => `<li style="margin:4px 0;"><a href="${esc(articlePath(o))}" style="text-decoration:underline;">${esc(o.title)}</a> · ${esc(formatPostDate(o.publishedAt, locale))}</li>`)
    .join("");
  return [
    `<div style="max-width:800px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;line-height:1.6;">`,
    `<p style="margin:0 0 16px;"><a href="/" style="text-decoration:underline;">Forgali</a> › <a href="/blog" style="text-decoration:underline;">${esc(EN_MESSAGES["footer.blog"])}</a></p>`,
    `<h1 style="font-size:2rem;font-weight:700;margin:0 0 8px;">${esc(a.title)}</h1>`,
    byline ? `<p style="font-size:0.9rem;margin:0 0 20px;">${esc(byline)}</p>` : "",
    img,
    // The article body as authored in Shopify admin — the store's own HTML,
    // not visitor input — spliced in unescaped, exactly as BlogPostPage renders it.
    `<div>${a.contentHtml}</div>`,
    more
      ? `<h2 style="font-size:1.2rem;font-weight:700;margin:32px 0 8px;">${esc(EN_MESSAGES["blog.more"])}</h2><ul style="list-style:disc;padding-left:20px;margin:0;">${more}</ul>`
      : "",
    `<p style="margin:24px 0 0;"><a href="/blog" style="text-decoration:underline;">${esc(EN_MESSAGES["blog.all"])}</a></p>`,
    `</div>`,
  ].join("\n");
}

function guidesIndexHead(): Head {
  return {
    title: GUIDES_INDEX_SEO.title,
    description: GUIDES_INDEX_SEO.description,
    path: GUIDES_INDEX_SEO.path,
  };
}

function guidesIndexBody(): string {
  const items = GUIDES.map(
    (g) =>
      `<li style="margin:10px 0;"><a href="/guides/${esc(g.slug)}" style="text-decoration:underline;font-weight:700;">${esc(g.h1)}</a><br>${esc(g.description)}</li>`
  ).join("");
  return [
    `<div style="max-width:800px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<p style="margin:0 0 16px;"><a href="/" style="text-decoration:underline;">Forgali</a> · ${esc(TRUST_LINE)}</p>`,
    `<h1 style="font-size:2rem;font-weight:700;margin:0 0 8px;">${esc(GUIDES_INDEX_SEO.h1)}</h1>`,
    `<p style="margin:0 0 20px;line-height:1.6;">${esc(GUIDES_INDEX_SEO.lead)}</p>`,
    `<ul style="list-style:none;padding:0;margin:0;">${items}</ul>`,
    `</div>`,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Homepage (English). Head mirrors Index.tsx's <Seo>; body mirrors what the
// hydrated page shows — the hero (same photo, same H1 and lead), the four
// FeaturedCategories tiles with the filtered views the header menu opens,
// BrandStatement, and the buying guides — as plain inline-styled HTML.
// The hero is painted here on purpose: the SPA only requests its photo once
// the bundle has run, which is what put mobile LCP at ~11 s. Preloading the
// same URLs and painting them before hydration starts that download from the
// HTML. heroImage.ts keeps the URLs identical to Hero.tsx's, so React reuses
// the cached file.
// ---------------------------------------------------------------------------
const EN = EN_MESSAGES;

function homeHead(): Head {
  return {
    title: EN["home.seoTitle"],
    description: EN["home.seoDescription"],
    path: "/",
    extra: [
      `<link rel="preload" as="image" href="${esc(HERO_MOBILE)}" media="${HERO_MOBILE_MEDIA}" fetchpriority="high"/>`,
      `<link rel="preload" as="image" href="${esc(HERO_DESKTOP)}" media="${HERO_DESKTOP_MEDIA}" fetchpriority="high"/>`,
    ],
  };
}

// FeaturedCategories.tsx order and labels. Bedroom's children are their own
// categories (bunk/loft/single), the rest are ?subcategory= views — listed only
// when the generated catalogue has products for them, like categoryBody's nav.
const HOME_CATEGORIES: Array<{ slug: string; label: string; children?: string[] }> = [
  { slug: "dining", label: EN["nav.dining"] },
  { slug: "living", label: EN["nav.living"] },
  { slug: "bedroom", label: EN["nav.bedroom"], children: ["bunk-beds", "loft-beds", "single-beds"] },
  { slug: "accessories", label: EN["nav.storage"], children: ["mattresses"] },
];

const PILL =
  "display:inline-block;padding:10px 24px;border-radius:9999px;font-size:14px;font-weight:500;text-decoration:none;margin:0 12px 12px 0;";

function homeBody(): string {
  const categories = HOME_CATEGORIES.map((c) => {
    const children = (c.children ?? [])
      .filter((slug) => hasOwn(categoryInfoMap, slug))
      .map(
        (slug) =>
          `<a href="/category/${esc(slug)}" style="text-decoration:underline;">${esc(categoryInfoMap[slug].title)}</a>`
      );
    const subs =
      CATS_OK && hasOwn(categorySubcategories, c.slug)
        ? categorySubcategories[c.slug]
            .filter((s) => hasOwn(CATS, `${c.slug}|${s.slug}`))
            .map(
              (s) =>
                `<a href="/category/${esc(c.slug)}?subcategory=${esc(s.slug)}" style="text-decoration:underline;">${esc(s.name)}</a>`
            )
        : [];
    const links = [...children, ...subs];
    return [
      `<li style="margin:12px 0;line-height:1.6;">`,
      `<a href="/category/${esc(c.slug)}" style="text-decoration:underline;font-weight:700;">${esc(c.label)}</a>`,
      links.length ? `<br>${links.join(" · ")}` : "",
      `</li>`,
    ].join("");
  }).join("");

  const guides = GUIDES.map(
    (g) => `<li style="margin:6px 0;"><a href="/guides/${esc(g.slug)}" style="text-decoration:underline;">${esc(g.h1)}</a></li>`
  ).join("");

  // Stand-in for Header.tsx at its rendered heights (40+73px on phones,
  // 44+86+41px from md up) and logo widths, so the hero sits where the
  // hydrated one will and nothing jumps when React swaps it in. The desktop
  // row carries the same top-level menu links.
  const copy = saleCopy();
  const nav = [
    ...HOME_CATEGORIES.map((c) => ({ href: `/category/${c.slug}`, label: c.label })),
    { href: "/smart-deals", label: EN[copy.sale] },
  ]
    .map((l) => `<a href="${esc(l.href)}" style="color:#1f2937;text-decoration:none;margin:0 14px;">${esc(l.label)}</a>`)
    .join("");

  // Sale-code pill, same sizes as SaleCountdown.tsx (bar 68px on phones, 76px
  // from sm, one 46px row from xl). The time is from when this HTML was built
  // (cached up to an hour); React's live countdown replaces it. Empty once the
  // code has ended.
  const codeLeft = Math.floor((SALE_CODE_END - Date.now()) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  // The seasonal look, the same as SaleTheme.tsx: its icon (lucide "package" or
  // the cut log), the hero label (.packing-tape in src/index.css or the plum
  // pill) and the bar and code-pill colours. The bar's growth rings are left
  // to React, which animates them in.
  const newYear = copy.theme === "newYear";
  const ICONS = {
    boxing: `<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>`,
    newYear: `<circle cx="12" cy="12" r="10"/><circle cx="11.2" cy="12.8" r="5.8"/><circle cx="10.6" cy="13.4" r="1.6"/>`,
  };
  const saleIcon = (size: number, style = "") =>
    copy.theme &&
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="${style}">${ICONS[copy.theme]}</svg>`;
  const kicker = newYear
    ? `<p style="display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;padding:4px 12px;border:1px solid hsl(33 60% 70%);border-radius:9999px;background:hsl(314 13% 14%);color:hsl(33 60% 70%);font-size:12px;line-height:16px;font-weight:700;letter-spacing:.05em;">${saleIcon(16)}${esc(EN[copy.kicker])}</p>`
    : copy.theme === "boxing"
    ? `<p style="display:inline-flex;align-items:center;gap:6px;transform:rotate(-2deg);margin:0 0 12px;padding:4px 16px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:.05em;color:hsl(314 13% 14%);background:linear-gradient(to bottom,hsl(33 52% 74%),hsl(33 48% 66%));clip-path:polygon(0 0,100% 0,calc(100% - 4px) 17%,100% 33%,calc(100% - 4px) 50%,100% 67%,calc(100% - 4px) 83%,100% 100%,0 100%,4px 83%,0 67%,4px 50%,0 33%,4px 17%);">${saleIcon(16)}${esc(EN[copy.kicker])}</p>`
    : `<p style="display:inline-block;margin:0 0 8px;padding:4px 12px;border-radius:4px;background:hsl(33 72% 36%);font-size:12px;font-weight:600;letter-spacing:.05em;">${esc(EN[copy.kicker])}</p>`;
  const codePill = saleCodeActive()
    ? `<span class="fg-pill${newYear ? " fg-pill-ny" : ""}"><span>${esc(EN["common.saleCodeBefore"])} <b>${esc(saleCode())}</b>${esc(EN["common.saleCodeAfter"])}</span><b>${Math.floor(codeLeft / 86400)}d ${two(Math.floor((codeLeft % 86400) / 3600))}h ${two(Math.floor((codeLeft % 3600) / 60))}m<span class="fg-sec"> ${two(codeLeft % 60)}s</span></b></span>`
    : "";

  return [
    // 600px tall on phones, 700px from md up — Hero.tsx's h-[600px] md:h-[700px].
    `<style>.fg-hero{height:600px}.fg-hero-text{left:32px}.fg-bar{height:40px;font-size:14px}.fg-bar-ret{display:none}.fg-logo{height:73px}.fg-logo img{display:block;width:140px;height:auto}.fg-nav{display:none}.fg-h1{font-size:1.875rem}.fg-lead{font-size:1rem}@media (min-width:768px){.fg-h1{font-size:2.25rem}.fg-lead{font-size:1.125rem}.fg-hero{height:700px}.fg-hero-text{left:64px}.fg-bar{height:44px;font-size:16px}.fg-bar-ret{display:inline}.fg-nav{display:flex}}.fg-bar.fg-code{height:68px;flex-direction:column;gap:6px 16px}.fg-pill{display:inline-flex;gap:6px;border-radius:9999px;border:1px solid hsl(33 60% 70%);background:hsl(314 13% 14%);padding:4px 12px;font-size:12px;line-height:16px}.fg-pill b{color:hsl(33 60% 70%)}.fg-pill.fg-pill-ny{background:hsl(33 60% 70%);color:hsl(314 13% 14%)}.fg-pill-ny b{color:inherit}@media (max-width:374px){.fg-sec{display:none}}@media (max-width:359px){.fg-pill{font-size:11px}}@media (min-width:640px){.fg-bar.fg-code{height:76px;font-size:16px}.fg-pill{font-size:14px;line-height:20px}}@media (min-width:1280px){.fg-bar.fg-code{height:46px;flex-direction:row}}@media (min-width:360px){.fg-logo img{width:155px}}@media (min-width:640px){.fg-logo{height:86px}.fg-logo img{width:210px}}</style>`,
    `<div class="fg-bar${codePill ? " fg-code" : ""}" style="display:flex;align-items:center;justify-content:center;background:${newYear ? "hsl(314 13% 14%)" : "hsl(33 72% 36%)"};box-sizing:border-box;color:#fff;font-family:Manrope,system-ui,sans-serif;font-weight:600;white-space:nowrap;"><span>${saleIcon(16, "display:inline-block;vertical-align:-3px;margin-right:8px;") || ""}${esc(EN[copy.bar])}<span class="fg-bar-ret"> · ${esc(EN["common.freeShipping"])} · ${esc(EN["common.returns30"])}</span></span>${codePill}</div>`,
    `<div class="fg-logo" style="display:flex;align-items:center;justify-content:center;background:#fff;"><a href="/"><img src="/forgali-logo-color.svg" alt="Forgali" width="1670" height="335"/></a></div>`,
    `<div class="fg-nav" style="height:41px;align-items:center;justify-content:center;background:#fff;font:14px Manrope,system-ui,sans-serif;">${nav}</div>`,
    `<div class="fg-hero" style="position:relative;width:100%;overflow:hidden;background:#3b3b3b;">`,
    `<picture><source media="${HERO_MOBILE_MEDIA}" srcset="${esc(HERO_MOBILE)}"/>`,
    `<img src="${esc(HERO_DESKTOP)}" alt="${esc(EN["hero.alt"])}" fetchpriority="high" style="display:block;width:100%;height:100%;object-fit:cover;"/></picture>`,
    `<div style="position:absolute;inset:0;background:linear-gradient(to right,rgba(0,0,0,.6),rgba(0,0,0,.3),rgba(0,0,0,0));"></div>`,
    `<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.5),rgba(0,0,0,0) 50%);"></div>`,
    `<div class="fg-hero-text" style="position:absolute;bottom:64px;right:32px;max-width:576px;color:#fff;font-family:Manrope,system-ui,sans-serif;">`,
    kicker,
    `<h1 class="fg-h1" style="line-height:1.2;font-weight:700;margin:0 0 12px;">${esc(EN[copy.title])}</h1>`,
    `<p class="fg-lead" style="line-height:1.5;margin:0 0 24px;text-shadow:0 1px 8px rgba(0,0,0,.5);">${esc(EN[copy.lead].replace("{code}", saleCode()))}</p>`,
    `<a href="/category/dining" style="${PILL}background:hsl(33 72% 36%);color:#fff;">${esc(EN["hero.ctaDining"])}</a>`,
    `<a href="/category/bedroom" style="${PILL}background:#fff;color:hsl(314 13% 14%);">${esc(EN["hero.ctaBeds"])}</a>`,
    `</div>`,
    `</div>`,
    `<div style="max-width:1100px;margin:0 auto;padding:32px 16px;font-family:system-ui,sans-serif;">`,
    `<p style="margin:0 0 24px;">${esc(TRUST_LINE)}</p>`,
    `<h2 style="font-size:1.5rem;font-weight:700;margin:0 0 8px;">${esc(EN["home.shopByCategory"])}</h2>`,
    `<ul style="list-style:none;padding:0;margin:0 0 32px;">${categories}</ul>`,
    `<h2 style="font-size:1.5rem;font-weight:700;margin:0 0 8px;">${esc(EN["brand.title"])}</h2>`,
    `<p style="margin:0 0 12px;line-height:1.6;">${esc(EN["brand.body1"] + EN["brand.bodyEm"] + EN["brand.body2"])}</p>`,
    `<p style="margin:0 0 32px;"><a href="/category/dining" style="text-decoration:underline;">${esc(EN["brand.cta"])}</a> · <a href="/about" style="text-decoration:underline;">${esc(EN["brand.learnMore"])}</a></p>`,
    `<h2 style="font-size:1.5rem;font-weight:700;margin:0 0 8px;"><a href="/guides" style="text-decoration:underline;">${esc(GUIDES_INDEX_SEO.h1)}</a></h2>`,
    `<ul style="list-style:disc;padding-left:20px;margin:0;">${guides}</ul>`,
    `</div>`,
  ].join("\n");
}

// One decoded, slash-free segment after the prefix, or null when the URL isn't
// shaped like a page this middleware should touch (deeper paths, empty, bad
// percent-encoding — all pass through).
function segmentAfter(prefix: string, pathname: string): string | null {
  let seg: string;
  try {
    seg = decodeURIComponent(pathname.slice(prefix.length).replace(/\/+$/, ""));
  } catch {
    return null;
  }
  if (!seg || seg.includes("/")) return null;
  return seg;
}

// The shell is identical for every route and changes only per deployment
// (hashed asset URLs), so cache it per isolate. Only cache a shell that
// carries both markers — anything else would make every later request fail.
let shellCache: string | null = null;
// French responses: swap the shell's <html lang> and move the pre-hydration
// body's internal links under /fr so a crawler reading the static HTML stays
// inside the French tree. Both are no-ops for English.
function localizeHtmlLang(html: string, locale: Locale): string {
  return locale === "en" ? html : html.replace('<html lang="en">', `<html lang="${HTML_LANG[locale]}">`);
}
function localizeBodyLinks(body: string, locale: Locale): string {
  return locale === "en" ? body : body.replace(/href="(\/[^"]*)"/g, (_, p: string) => `href="${localizePath(p, locale)}"`);
}
const NOINDEX_META = `<meta name="robots" content="noindex, follow" data-rh="true"/>`;

// Marks the shell request so the handler serves it untouched. "/" is in the
// matcher, so without this the shell fetch would hit this middleware again.
const SHELL_FETCH_HEADER = "x-forgali-shell";

async function fetchShell(origin: string): Promise<string | null> {
  if (shellCache) return shellCache;
  // The build id in the query keeps a CDN copy of "/" from one deployment from
  // ever answering the next deployment's shell fetch (static serving ignores it).
  const res = await fetch(`${origin}/?shell=${encodeURIComponent(BUILD_ID || "x")}`, {
    headers: { [SHELL_FETCH_HEADER]: "1" },
    signal: timeoutSignal(3000),
  });
  if (!res.ok) return null;
  const text = await res.text();
  if (!text.includes(START_MARK) || !text.includes(END_MARK)) return null;
  // Another deployment's shell (alias still switching, or a CDN copy): serve
  // this request as the plain shell, try again on the next one, cache nothing.
  if (BUILD_ID && !text.includes(BUILD_STAMP)) return null;
  shellCache = text;
  return text;
}

const FEED_PATHS = ["/google-feed.xml", "/google-merchant-feed.xml"];
const LIVE_CATALOG_MS = 6000;
// Short: a shopper is waiting on this one, and the built value is the fallback.
const LIVE_PRODUCT_MS = 1500;

// The feed file from this build with live prices and stock. Any failure throws
// into the handler's catch → the built file is served as is.
async function liveFeed(origin: string, path: string): Promise<Response | undefined> {
  const [built, live] = await Promise.all([
    fetch(`${origin}${path}?build=${encodeURIComponent(BUILD_ID || "x")}`, {
      headers: { [SHELL_FETCH_HEADER]: "1" },
      signal: timeoutSignal(LIVE_CATALOG_MS),
    }),
    fetchLiveCatalog(LIVE_CATALOG_MS),
  ]);
  if (!built.ok) return;
  const xml = await built.text();
  if (!xml.includes("<item>")) return;
  return new Response(refreshFeed(xml, live), {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=600",
      "x-live-stock": "1", // canary: price and stock were read live
    },
  });
}

async function notFound(origin: string): Promise<Response> {
  // Serve the site's own 404 page, but with the status code Google needs.
  // public/404.html is a static asset, so this can't recurse through middleware.
  const page = await fetch(`${origin}/404.html`, { signal: timeoutSignal(3000) });
  return new Response(page.body, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-robots-tag": "noindex",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}

// A product taken off the store (src/lib/retiredProducts.ts) → 301 to its
// closest category. Only called for handles missing from the live list, so a
// product that comes back is never hidden behind its own redirect.
function retiredRedirect(handle: string, url: string, locale: Locale): Response | null {
  const to = retiredProductTarget(handle);
  if (!to) return null;
  const target = new URL(url);
  target.pathname = localizePath(`/category/${to.category}`, locale);
  // These named an option of the old product; ad and email tags stay.
  target.searchParams.delete("variant");
  target.searchParams.delete("finish");
  target.searchParams.delete("subcategory");
  // An emptied view would only redirect again, so go straight to its parent.
  if (to.subcategory && !(CATS_OK && !hasOwn(CATS, `${to.category}|${to.subcategory}`))) {
    target.searchParams.set("subcategory", to.subcategory);
  }
  return new Response(null, {
    status: 301,
    headers: {
      location: target.pathname + target.search,
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}

export default async function middleware(request: Request) {
  try {
    if (request.method !== "GET" && request.method !== "HEAD") return;
    // Our own shell fetch (fetchShell) — serve the static index.html as is.
    if (request.headers.get(SHELL_FETCH_HEADER)) return;

    const { pathname: rawPathname, origin, searchParams } = new URL(request.url);
    if (FEED_PATHS.includes(rawPathname)) return await liveFeed(origin, rawPathname);
    // "/fr/…" → locale fr + the English-shaped path every builder below expects.
    const { locale, path: pathname } = stripLocale(rawPathname);

    let head: Head | null = null;
    let body: string | null = null;
    let liveStock = false;

    if (pathname === "/" && locale === "en") {
      head = homeHead();
      body = homeBody();
    } else if (hasOwn(STATIC_PAGE_SEO, pathname)) {
      const key = pathname as StaticPagePath;
      head = staticHead(key);
      body = staticBody(key);
    } else if (pathname === "/guides" || pathname === "/guides/") {
      head = guidesIndexHead();
      body = guidesIndexBody();
    } else if (pathname.startsWith("/guides/")) {
      const slug = segmentAfter("/guides/", pathname);
      if (!slug) return;
      const g = getGuide(slug);
      // Unknown guide → real 404; the slug set lives in this repo.
      if (!g) return notFound(origin);
      head = guideHead(g);
      body = guideBody(g);
    } else if (pathname === "/blog" || pathname === "/blog/") {
      head = blogIndexHead(locale);
      // A failed read ships the head over the plain shell; the SPA fetches the
      // same list after hydration.
      const posts = await fetchBlogArticles(locale, { timeoutMs: BLOG_FETCH_MS }).catch(() => null);
      body = posts ? blogIndexBody(posts, locale) : null;
    } else if (pathname.startsWith("/blog/")) {
      const handle = segmentAfter("/blog/", pathname);
      if (!handle) return;
      // A failed article read throws into the outer catch → plain shell. The
      // list is only for the "more from the blog" links, so it may fail alone.
      const [post, others] = await Promise.all([
        fetchBlogArticle(handle, locale, { timeoutMs: BLOG_FETCH_MS }),
        fetchBlogArticles(locale, { timeoutMs: BLOG_FETCH_MS }).catch((): BlogArticle[] => []),
      ]);
      // Shopify answered and has no visible post by that handle (hidden,
      // deleted or mistyped) → real 404, like an unknown guide slug.
      if (!post) return notFound(origin);
      head = blogPostHead(post);
      body = blogPostBody(post, others, locale);
    } else if (pathname.startsWith("/product/")) {
      const handle = segmentAfter("/product/", pathname);
      if (!handle) return;
      if (!KNOWN.has(handle)) {
        const moved = HANDLES_OK ? retiredRedirect(handle, request.url, locale) : null;
        if (moved) return moved;
        // Deleted/unknown product → real 404 (unless the handle list looks
        // degraded, in which case do nothing rather than 404 real pages).
        return HANDLES_OK ? notFound(origin) : undefined;
      }
      const built = META_OK && hasOwn(META, handle) ? META[handle] : undefined;
      if (!built) return; // known product, no meta (or degraded meta) → today's shell
      // A slow or failed read keeps the values from the last deploy.
      const live = await fetchLiveProduct(handle, LIVE_PRODUCT_MS).catch(() => null);
      liveStock = live !== null;
      const m: ProductMeta = live
        ? {
            ...built,
            p: live.price,
            c: live.currency,
            k: live.sku || undefined,
            a: live.available,
            l: live.listPrice,
            f: live.pricesVary,
          }
        : built;
      head = productHead(handle, m);
      body = productBody(handle, m);
    } else if (pathname.startsWith("/category/")) {
      const category = segmentAfter("/category/", pathname);
      if (!category) return;
      if (!hasOwn(categoryInfoMap, category)) {
        // The SPA client-renders not-found for these; answer it as a real 404.
        // The slug set lives in this repo (src/lib/categoryInfo), so unlike
        // product handles it cannot go stale independently of the routes.
        return notFound(origin);
      }
      const subcategory = searchParams.get("subcategory");
      // A filter view with no products (?subcategory=multi-bunk), an empty
      // one (?subcategory=) or a made-up slug renders an empty grid with a 200
      // — 49 Soft 404s in Search Console as of 2026-11-03. Send those to the
      // parent category. The generator only emits "cat|sub" keys for views
      // that have products, so a missing key means an empty view; CATS_OK
      // keeps a degraded build from redirecting real ones.
      if (subcategory !== null && CATS_OK && !hasOwn(CATS, `${category}|${subcategory}`)) {
        const target = new URL(request.url);
        target.searchParams.delete("subcategory");
        return new Response(null, {
          status: 301,
          headers: {
            location: target.pathname + target.search,
            "cache-control": "public, max-age=0, s-maxage=3600",
          },
        });
      }
      head = categoryHead(category, subcategory);
      // Subcategory views get the FILTERED list under their own copy (see
      // categoryBody) — they used to get no body at all, which is why they sit
      // deepest in the SERPs of every indexed route shape.
      body = categoryBody(category, subcategory);
    }

    // The French homepage has no head builder yet (the English one keeps its
    // static head in index.html); it still needs lang="fr" and, while staged,
    // the noindex meta, so it is the one headless route handled here.
    const frenchHome = locale === "fr" && pathname === "/";
    if (!head && !frenchHome) return;

    const shell = await fetchShell(origin);
    if (!shell) return;

    const start = shell.indexOf(START_MARK);
    const end = shell.indexOf(END_MARK);
    if (start === -1 || end === -1 || end <= start) return;

    const headHtml = head
      ? renderHead(head, locale)
      : (FR_INDEXABLE ? "" : NOINDEX_META + "\n    ") + shell.slice(start + START_MARK.length, end);
    let html = localizeHtmlLang(
      shell.slice(0, start) + headHtml + shell.slice(end + END_MARK.length),
      locale
    );

    // Body SSR is additive: if the mount point isn't the exact empty div (or
    // this route has no body), the head-injected shell ships as before.
    let bodyInjected = false;
    if (body) {
      const rootAt = html.indexOf(ROOT_MARK);
      if (rootAt !== -1) {
        html =
          html.slice(0, rootAt) +
          `<div id="root">` +
          localizeBodyLinks(body, locale) +
          `</div>` +
          html.slice(rootAt + ROOT_MARK.length);
        bodyInjected = true;
      }
    }

    return new Response(html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-language": HREFLANG[locale],
        "cache-control": "public, max-age=0, s-maxage=3600",
        "x-routehead": "1", // deploy canary: proves this response was rewritten
        ...(BUILD_ID ? { "x-shell-build": BUILD_ID } : {}), // canary: which build's shell this is
        ...(bodyInjected ? { "x-routebody": "1" } : {}), // canary: body SSR ran
        ...(liveStock ? { "x-live-stock": "1" } : {}), // canary: price and stock were read live
      },
    });
  } catch {
    // Never let head injection take a page down — serve the plain shell.
    return;
  }
}
