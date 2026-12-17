import { REVIEWS } from "../data/reviews";
import { SYNDICATED_REVIEW_INDEX, SYNDICATED_REVIEW_SOURCE } from "../data/syndicatedReviewIndex";

// Product reviews.
//
// How a review gets on the site:
//   1. A customer fills the form on a product page (ProductReviews.tsx). The
//      form emails the review to us through Web3Forms. Nothing is published.
//   2. We check the order (name, email, order number) and, once approved, add
//      the review to src/data/reviews.ts under the product's handle.
//   3. The next deploy shows it on the product page, in the server-rendered
//      HTML (middleware.ts) and in the Product structured data.
//
// Rules that keep the star ratings eligible for Google's review snippets and
// on the right side of Canada's Competition Act:
//   - Only reviews written by real customers go in reviews.ts. Never
//     invented, never copied from the manufacturer's or another retailer's site.
//   - Negative reviews are published too. Only spam, abuse and reviews of the
//     wrong product are held back.
//   - `verified` is true only when we matched the review to a Forgali order.
//   - `incentivized` is true when the customer was offered anything for the
//     review (a discount code, for example); the page then says so.
//   - The structured data is built from the same list the page shows, so the
//     markup can never claim a rating the visitor cannot see.
//
// Reviews from Plank & Beam (`source: "plankandbeam"`):
//   Maxwood, the maker, gave Forgali permission to show the reviews its
//   customers left on plankandbeam.com for the same products.
//   scripts/import-plank-and-beam-reviews.py matches the products by SKU and
//   writes the reviews to public/reviews/<handle>.json (all of them, loaded by
//   the page), src/data/syndicated-review-heads.json (the first few, for the
//   server-rendered HTML) and src/data/syndicatedReviewIndex.ts (star counts).
//   Reviews from Max & Lily (`source: "maxandlily"`) work the same way for the
//   bedroom pieces: scripts/import-max-and-lily-reviews.py adds them to the
//   same three places (owner's request, 2026-12-16).
//   They carry no source line on the page (removed at the owner's request, 2026-12-08).
//   Customer photos come with them (`photos`), shown as thumbnails that open
//   larger; the pictures stay on Plank & Beam's review image host. 5-star
//   reviews with photos are listed first (owner's request, 2026-12-16): the
//   import writes the file in that order and orderForDisplay keeps it so.
//   Structured data: their ratings ARE counted in the Product aggregateRating
//   (owner's decision, 2026-12-08, made knowing the risk). Google's review
//   snippet rules say "Don't aggregate reviews or ratings from other
//   websites"; if Google acts on that, the site can lose its rich results
//   until this is undone. To undo it, set SYNDICATED_IN_SCHEMA to false below:
//   the markup then goes back to Forgali's own reviews only. The first few
//   Plank & Beam reviews the page shows are also listed as `review` items
//   (owner's request, 2026-12-16); the same switch removes them.

// PAUSE SWITCH. While this is true the site behaves as it did before reviews
// were added: no stars under the product title, no review section or review
// form, no rating in the structured data, no rating line in the meta
// description, nothing in the server-rendered HTML (middleware.ts). Nothing is
// deleted: the review data, the Plank & Beam import and every setting below
// stay exactly as they are. Set it to false and deploy to bring it all back.
export const REVIEWS_PAUSED: boolean = false;

export interface ProductReview {
  /** Stable id, unique within the product (used as the React key and anchor). */
  id: string;
  /** Display name, as the customer asked for it ("Marie L."). */
  author: string;
  /** Whole stars, 1 to 5. */
  rating: number;
  title?: string;
  body: string;
  /** ISO date the review was received, YYYY-MM-DD. */
  date: string;
  /** City / province, only if the customer gave it. */
  location?: string;
  /** Finish or size they bought, shown as "Purchased: …". */
  purchased?: string;
  /** Matched to a real Forgali order. */
  verified?: boolean;
  /** The customer was offered something in return for a review. */
  incentivized?: boolean;
  /** Set on reviews first posted on the maker's own site. */
  source?: "plankandbeam" | "maxandlily";
  /** Our public answer, if we wrote one. */
  reply?: { body: string; date: string };
  /** Pictures the customer attached. Read them through reviewPhotos(). */
  photos?: ReviewPhoto[];
}

export interface ReviewPhoto {
  /** Small square crop for the row under the review. */
  thumb: string;
  /** The full picture, opened when the thumbnail is clicked. */
  url: string;
}

// A photo is only ever loaded from here (Plank & Beam's review image host).
// Anything else in the data is ignored.
const PHOTO_HOSTS = ["https://cdn-yotpo-images-production.yotpo.com/"];
const MAX_PHOTOS = 6;
const isPhotoUrl = (u: unknown): u is string =>
  typeof u === "string" && PHOTO_HOSTS.some((h) => u.startsWith(h));

/** The review's photos that are safe to show; empty when it has none. */
export function reviewPhotos(r: ProductReview): ReviewPhoto[] {
  const list: unknown = r.photos;
  if (!Array.isArray(list)) return [];
  return list
    .filter((p): p is ReviewPhoto => !!p && typeof p === "object" && isPhotoUrl(p.thumb) && isPhotoUrl(p.url))
    .slice(0, MAX_PHOTOS);
}

/** 5-star reviews with photos first, everything else after, each group in the
 *  order it came in (newest first). */
export function orderForDisplay(reviews: ProductReview[]): ProductReview[] {
  const lead = (r: ProductReview) => r.rating === 5 && reviewPhotos(r).length > 0;
  return [...reviews.filter(lead), ...reviews.filter((r) => !lead(r))];
}

export interface ReviewSummary {
  count: number;
  /** Mean rating rounded to one decimal, e.g. 4.7. 0 when there are none. */
  average: number;
  /** Reviews per star, index 0 = 1 star … index 4 = 5 stars. */
  breakdown: [number, number, number, number, number];
}

export const isValidReview = (r: unknown): r is ProductReview => {
  if (!r || typeof r !== "object") return false;
  const x = r as Record<string, unknown>;
  return (
    typeof x.id === "string" &&
    typeof x.author === "string" &&
    x.author.trim() !== "" &&
    typeof x.body === "string" &&
    x.body.trim() !== "" &&
    typeof x.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
    typeof x.rating === "number" &&
    Number.isInteger(x.rating) &&
    x.rating >= 1 &&
    x.rating <= 5
  );
};

const ALL = REVIEWS as unknown as Record<string, unknown>;

/** Published reviews for a product handle, newest first. A malformed entry is
 *  dropped rather than rendered half-empty or counted in the average. */
export function reviewsFor(handle: string): ProductReview[] {
  const list = Object.prototype.hasOwnProperty.call(ALL, handle) ? ALL[handle] : null;
  if (!Array.isArray(list)) return [];
  return list.filter(isValidReview).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function summarize(reviews: ProductReview[]): ReviewSummary {
  const breakdown: ReviewSummary["breakdown"] = [0, 0, 0, 0, 0];
  let total = 0;
  for (const r of reviews) {
    breakdown[r.rating - 1] += 1;
    total += r.rating;
  }
  const count = reviews.length;
  return { count, average: count ? Math.round((total / count) * 10) / 10 : 0, breakdown };
}

const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** Star counts of the Plank & Beam reviews for this product, or null. */
export function syndicatedBreakdown(handle: string): ReviewSummary["breakdown"] | null {
  return hasOwn(SYNDICATED_REVIEW_INDEX, handle) ? SYNDICATED_REVIEW_INDEX[handle] : null;
}

/** Whose reviews a product's syndicated ones are: the maker's, Plank & Beam
 *  for dining and living pieces, Max & Lily for bedroom pieces. Null when the
 *  product has none. */
export function syndicatedSource(handle: string): "plankandbeam" | "maxandlily" | null {
  if (!hasOwn(SYNDICATED_REVIEW_INDEX, handle)) return null;
  return hasOwn(SYNDICATED_REVIEW_SOURCE, handle) ? "maxandlily" : "plankandbeam";
}

/** The message key of the "Includes reviews collected by …" note, or null
 *  when the product shows none: Max & Lily's reviews carry no note. */
export const syndicatedNoteKey = (handle: string): "reviews.includesPb" | null =>
  syndicatedSource(handle) === "plankandbeam" ? "reviews.includesPb" : null;

/** Whether a review shows the "received a discount" line. Max & Lily's
 *  reviews never do. */
export const showsIncentiveNote = (r: { incentivized?: boolean; source?: string }): boolean =>
  !!r.incentivized && r.source !== "maxandlily";

/** What the page shows: Forgali's own reviews plus the maker's. */
export function displaySummary(handle: string): ReviewSummary {
  if (REVIEWS_PAUSED) return summarize([]);
  const own = summarize(reviewsFor(handle));
  const extra = syndicatedBreakdown(handle);
  if (!extra) return own;
  const breakdown = own.breakdown.map((n, i) => n + extra[i]) as ReviewSummary["breakdown"];
  const count = breakdown.reduce((a, b) => a + b, 0);
  const total = breakdown.reduce((a, n, i) => a + n * (i + 1), 0);
  return { count, average: count ? Math.round((total / count) * 10) / 10 : 0, breakdown };
}

/** Where the page loads a product's Plank & Beam reviews from. */
export const syndicatedReviewsUrl = (handle: string): string => `/reviews/${handle}.json`;

/** "4.7", "5.0": one decimal, the way the page and the markup both print it. */
export const formatAverage = (average: number): string => average.toFixed(1);

// Google reads at most a handful of individual reviews; the aggregate still
// counts every one of them.
const JSONLD_REVIEW_LIMIT = 10;

/** Count the Plank & Beam ratings in aggregateRating. See the note at the top
 *  of this file before changing it; `false` is the cautious setting. */
export const SYNDICATED_IN_SCHEMA = true;

/** The Plank & Beam reviews that go in the markup as `review` items: the
 *  first few of the list the page shows (the same ones middleware.ts prints
 *  in the server HTML), so every marked-up review is one a visitor can read. */
export const SYNDICATED_JSONLD_LIMIT = 5;

const reviewItem = (r: ProductReview): Record<string, unknown> => ({
  "@type": "Review",
  author: { "@type": "Person", name: r.author },
  datePublished: r.date,
  ...(r.title ? { name: r.title } : {}),
  reviewBody: r.body,
  reviewRating: {
    "@type": "Rating",
    ratingValue: String(r.rating),
    bestRating: "5",
    worstRating: "1",
  },
});

/** `aggregateRating` + `review` for a product's JSON-LD. The rating is the one
 *  the page shows (displaySummary) when SYNDICATED_IN_SCHEMA is on, else
 *  Forgali's own reviews only. `review` items are Forgali's own first, then
 *  (only while SYNDICATED_IN_SCHEMA is on) the first few Plank & Beam reviews
 *  passed in as `shown`, which must be ones the page displays. Empty object
 *  when there is nothing to rate, so nothing is ever claimed. */
export function reviewJsonLd(
  handle: string,
  shown: ProductReview[] = [],
): Record<string, unknown> {
  if (REVIEWS_PAUSED) return {};
  const reviews = reviewsFor(handle).filter((r) => !r.source);
  const s = SYNDICATED_IN_SCHEMA ? displaySummary(handle) : summarize(reviews);
  if (!s.count) return {};
  const extra = SYNDICATED_IN_SCHEMA
    ? shown.filter((r) => r.source).slice(0, SYNDICATED_JSONLD_LIMIT)
    : [];
  const items = [...reviews, ...extra].slice(0, JSONLD_REVIEW_LIMIT);
  return {
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: formatAverage(s.average),
      reviewCount: s.count,
      bestRating: "5",
      worstRating: "1",
    },
    ...(items.length ? { review: items.map(reviewItem) } : {}),
  };
}

/** "November 3, 2026" / "3 novembre 2026". Parsed as a plain calendar date so
 *  the day never shifts with the reader's time zone. */
export function formatReviewDate(iso: string, locale: "en" | "fr"): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

// Rating line for a product's meta description (the grey text under a search
// result). Plain text, not structured data, so it may count the Plank & Beam
// reviews: it states what the page itself shows. Only used when there are
// enough reviews for the number to mean something and the average is good;
// otherwise the description stays as authored.
const SNIPPET_MIN_REVIEWS = 5;
const SNIPPET_MIN_AVERAGE = 4;
const META_DESCRIPTION_MAX = 160;

export function ratingForSnippet(handle: string): { average: string; count: number } | null {
  const s = displaySummary(handle);
  if (s.count < SNIPPET_MIN_REVIEWS || s.average < SNIPPET_MIN_AVERAGE) return null;
  return { average: formatAverage(s.average), count: s.count };
}

/** `lead` first, then as much of `description` as fits in a meta description,
 *  cut at a sentence end when one is near, else at a word. */
export function leadDescription(lead: string, description: string): string {
  const room = META_DESCRIPTION_MAX - lead.length - 1;
  const text = description.trim();
  if (!text || room < 30) return lead;
  if (text.length <= room) return `${lead} ${text}`;
  const cut = text.slice(0, room);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (sentence > room * 0.5) return `${lead} ${cut.slice(0, sentence + 1)}`;
  const word = cut.lastIndexOf(" ");
  return `${lead} ${(word > 0 ? cut.slice(0, word) : cut).replace(/[,;:\s]+$/, "")}…`;
}
