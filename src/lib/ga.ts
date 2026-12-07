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
// Purchase does NOT live here: checkout runs on Shopify's domain.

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
