// GA4 (G-FJSKKZF4H4) shopping events beyond page views.
//
// gtag.js is loaded in index.html with two targets: Google Ads
// (AW-18359088538) and GA4. Until December 2026 the site sent GA4 nothing but
// page views, so add-to-carts could only be read in Meta Events Manager.
// Every event here is pinned to the GA4 target with send_to, so the Google
// Ads tag and its conversion setup see nothing new.
//
// item_id is the Shopify handle, the same value as <g:id> in
// public/google-feed.xml and the ids the Meta and Pinterest tags send.
//
// Purchase does NOT live here: checkout runs on Shopify's domain. What does
// live here is the handoff: gaCartAttributes() sends this browser's GA4
// client and session ids along with the cart, so the "GA4 Purchase" custom
// pixel in Shopify can report the order under the same visit, and GA4 can
// credit it to the channel that brought the visitor (organic search, ads,
// ChatGPT, ...). Same pattern as the ad click ids in src/lib/adClick.ts.

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA4_ID = "G-FJSKKZF4H4";

/** GA4 recommended events only (add_to_cart, ...). */
export const trackGa = (event: string, params: Record<string, unknown> = {}): void => {
  window.gtag?.("event", event, { ...params, send_to: GA4_ID });
};

// _ga=GA1.1.<random>.<first visit s>  ->  client id "<random>.<first visit s>"
const GA_CLIENT = /(?:^|;\s*)_ga=GA\d\.\d\.(\d{1,20}\.\d{1,20})(?:;|$)/;
// _ga_<stream>=GS1.1.<session id>.<n>...   or   GS2.1.s<session id>$o<n>...
const GA_SESSION = new RegExp(
  `(?:^|;\\s*)_ga_${GA4_ID.slice(2)}=GS\\d\\.\\d\\.s?(\\d{6,20})[.$]`,
);

/**
 * Cart attributes for cartCreate: the GA4 client id and session id, read from
 * the cookies gtag set on forgali.com. Empty when GA4 is blocked or has not
 * set its cookies yet; the order still goes through, it is just not tied to a
 * visit in GA4.
 */
export const gaCartAttributes = (): Array<{ key: string; value: string }> => {
  if (typeof document === "undefined") return [];
  const attributes: Array<{ key: string; value: string }> = [];
  try {
    const cid = GA_CLIENT.exec(document.cookie);
    if (cid) attributes.push({ key: "ga_cid", value: cid[1] });
    const sid = GA_SESSION.exec(document.cookie);
    if (cid && sid) attributes.push({ key: "ga_sid", value: sid[1] });
  } catch {
    /* cookies unavailable: checkout must not care */
  }
  return attributes;
};
