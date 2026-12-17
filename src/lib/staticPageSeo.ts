// Head + minimal body copy for the site's static routes, shared by the pages
// themselves and by middleware.ts.
//
// Why this exists: /product/* and /category/* have had their real head injected
// into the initial HTML since 2026-08-04, but the static routes were never in
// the middleware matcher. They therefore served the generic shell title
// ("Forgali | Solid Wood Furniture for Every Room") and an empty <div id="root">
// to anything that doesn't run JavaScript. Search Console on 2026-08-11 showed
// exactly what that costs: /about ranking position 3.1 with 45 impressions and
// ZERO clicks, /shipping position 4.8 with 28 and zero, /contact position 10.2
// with 48 and zero — page-one placements advertised under a title that says
// nothing about the page.
//
// The strings are the single source of truth: each page spreads seoProps() into
// its <Seo>, and the middleware renders the same values. Change copy here.
//
// `h1` / `lead` / `facts` drive the pre-hydration body only. React replaces the
// container on mount, so this is what crawlers and AI fetchers read, never what
// a visitor sees. Every line must be a fact the rendered page also states.

export interface StaticPageSeo {
  title: string;
  description: string;
  path: string;
  h1: string;
  lead: string;
  /** Short factual bullets for the pre-hydration body. */
  facts?: string[];
}

import type { Locale } from "../i18n/locale";
import { frenchEditorial, ownEntry } from "../i18n/editorial";


export const STATIC_PAGE_SEO = {
  "/shipping": {
    title: "Shipping Information – Free Shipping | Forgali",
    description:
      "How Forgali shipping works: free delivery, processing times, tracking, and what to check when your furniture arrives.",
    path: "/shipping",
    h1: "Shipping Information",
    lead: "Free shipping on every order, with tracking on every shipment.",
    facts: [
      "Shipping is free on all orders.",
      "Standard delivery takes 12-18 business days.",
      "No duties or brokerage fees on delivery.",
      "Inspect your delivery on arrival and report any damage to support@forgali.com.",
    ],
  },
  "/returns": {
    title: "Returns & Cancellations – 30-Day Policy | Forgali",
    description:
      "Forgali's return policy: 30-day returns on unused items, order changes and cancellations, and how we handle damaged or incorrect deliveries.",
    path: "/returns",
    h1: "Returns & Cancellations",
    lead: "30-day returns on new, unused, unassembled items, handled here in Canada.",
    facts: [
      "Returns are accepted on new, unused, unassembled items within 30 days of delivery.",
      "Return shipping is the customer's responsibility and a restocking fee of up to 20% may apply.",
      "If an item arrives damaged, defective or incorrect, we cover return shipping and waive the restocking fee.",
      "Request a return authorization by emailing support@forgali.com.",
    ],
  },
  "/contact": {
    title: "Contact Forgali – Support for Orders & Delivery",
    description:
      "Reach Forgali at (365) 387-2345 or support@forgali.com. A 100% online Canadian furniture store, no showroom. We respond within 24 hours.",
    path: "/contact",
    h1: "Contact Forgali",
    lead: "Call (365) 387-2345 or email support@forgali.com. We respond within 24 hours, Monday to Friday.",
    facts: [
      "Forgali's phone number is (365) 387-2345, answered Monday to Friday, 9:00 AM to 5:00 PM EST.",
      "Forgali is an online-only store: there is no retail showroom.",
      "Email support@forgali.com for orders, delivery and product questions.",
    ],
  },
  "/faqs": {
    title: "FAQs – Shipping, Assembly, Returns & Warranty | Forgali",
    description:
      "Answers to common questions about Forgali furniture: materials, shipping times, assembly, returns, warranty coverage, and child safety.",
    path: "/faqs",
    h1: "Frequently Asked Questions",
    lead: "Common questions about our products, shipping, and policies.",
    // Body comes from SITE_FAQS — the real Q&A, not a summary of it.
  },
  "/about": {
    // "Forgali Design Centre" is the name people still search for (Search
    // Console: brand queries "forgali design centre" / "forgali furniture").
    // The rendered page tells that story in Our Story, but the title, the
    // description and the pre-hydration body never said it, so crawlers that
    // don't run JavaScript could not connect the old name to this page.
    title: "About Forgali | Formerly Forgali Design Centre",
    description:
      "Forgali began as Forgali Design Centre, a custom furniture showroom near Toronto. Today we sell solid wood beds, dining and living furniture online, shipped free.",
    path: "/about",
    h1: "About Forgali",
    lead: "Formerly Forgali Design Centre, now an online-only Canadian store for solid wood beds and Plank & Beam dining and living furniture.",
    // No `facts`: middleware.ts renders the full About copy (Our Story
    // onward) from the about.* dictionary strings instead of a summary.
  },
  "/warranty": {
    title: "Warranty – Coverage & Claims | Forgali",
    description:
      "What Forgali's limited warranty covers, what it doesn't, and how to make a claim on your solid wood furniture, backed by Canadian support.",
    path: "/warranty",
    h1: "Warranty",
    lead: "A 5-year limited warranty covering manufacturing defects, supported from Canada.",
    facts: [
      "Forgali furniture carries a 5-year limited warranty against manufacturing defects.",
      "Claims are handled by email at support@forgali.com with your order number.",
    ],
  },
  "/safety-standards": {
    title: "Bunk & Loft Bed Safety Standards | Forgali",
    description:
      "How Forgali beds address Health Canada guidance: guardrails, low-VOC finishes, and structural integrity, plus safety tips for parents.",
    path: "/safety-standards",
    h1: "Bunk & Loft Bed Safety Standards",
    lead: "Guardrails, low-VOC finishes and solid wood construction, plus safety guidance for parents.",
    facts: [
      "Our children's beds are manufactured and tested to applicable children's furniture safety standards.",
      "Finishes are low-VOC.",
      "As a general guideline, the raised level of a loft or bunk bed is not recommended for children under six.",
    ],
  },
  "/assembly": {
    title: "Assembly Guide – Tips & Instructions | Forgali",
    description:
      "Get ready to build: assembly tips for solid wood furniture, typical build times, and how to get replacement instructions for your model.",
    path: "/assembly",
    h1: "Assembly Guide",
    lead: "What to expect when you build: tools, typical times, and replacement instructions.",
    facts: [
      "All beds require assembly and ship with step-by-step instructions and the necessary hardware.",
      "Most beds can be assembled in 1-2 hours with basic tools.",
      "Replacement instructions and parts are available by emailing support@forgali.com.",
    ],
  },
  "/smart-deals": {
    title: "Christmas Sale: Solid Wood Furniture | Forgali",
    description:
      "Christmas sale prices on solid wood bunk beds, loft beds, and furniture for every room, with free shipping.",
    path: "/smart-deals",
    h1: "Christmas Sale",
    lead: "Christmas sale prices on solid wood beds and furniture, with free shipping.",
  },
  "/privacy": {
    title: "Privacy Policy | Forgali",
    description:
      "How Forgali collects, uses, and protects your personal information when you shop with us or subscribe to our emails.",
    path: "/privacy",
    h1: "Privacy Policy",
    lead: "How Forgali collects, uses and protects your personal information.",
  },
  "/terms": {
    title: "Terms of Service | Forgali",
    description:
      "The terms that apply when you browse or buy from Forgali, including orders, pricing, and returns.",
    path: "/terms",
    h1: "Terms of Service",
    lead: "The terms that apply when you browse or buy from Forgali.",
  },
} satisfies Record<string, StaticPageSeo>;

export type StaticPagePath = keyof typeof STATIC_PAGE_SEO;

// AboutPage structured data, shared by AboutPage.tsx (hydrated) and
// middleware.ts (initial HTML) so both emit the same block. It points at the
// Organization declared once in index.html (same @id, so the graph merges);
// that node carries alternateName "Forgali Design Centre".
export const ABOUT_PAGE_JSONLD: Record<string, unknown>[] = [
  {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": "https://www.forgali.com/about#webpage",
    url: "https://www.forgali.com/about",
    name: "About Forgali, formerly Forgali Design Centre",
    description:
      "Forgali began as Forgali Design Centre, a custom furniture showroom in the Greater Toronto Area, and is now an online-only Canadian retailer of solid wood beds and Plank & Beam dining and living furniture.",
    isPartOf: { "@id": "https://www.forgali.com/#website" },
    about: { "@id": "https://www.forgali.com/#organization" },
    mainEntity: { "@id": "https://www.forgali.com/#organization" },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.forgali.com/" },
      { "@type": "ListItem", position: 2, name: "About Forgali", item: "https://www.forgali.com/about" },
    ],
  },
];

/** The subset <Seo> accepts — pages spread this so the two can't drift. */
export const seoProps = (path: StaticPagePath, locale: Locale = "en") => {
  const p = STATIC_PAGE_SEO[path];
  const fr = locale === "fr" ? ownEntry(frenchEditorial()?.staticPages, path) : null;
  return { title: fr?.title ?? p.title, description: fr?.description ?? p.description, path: p.path };
};
