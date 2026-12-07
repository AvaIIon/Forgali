// The server-rendered body that middleware.ts puts inside #root, kept from
// before React replaces it.
//
// Why: product pages fetch their data from the Shopify Storefront API in the
// browser. When that request fails (Google's renderer hits this on a share of
// its crawls), the page used to fall to an error view with a noindex tag, and
// Search Console dropped live products as "Excluded by 'noindex' tag" (66 of
// 297 on 2026-12-06). With this snapshot the page can keep showing the same
// product content the server already sent instead of an error.
let snapshot: { path: string; html: string } | null = null;

/** Call once, before createRoot().render() wipes the server markup. */
export function captureSsrBody(): void {
  try {
    const root = document.getElementById("root");
    if (root && root.firstElementChild) {
      snapshot = { path: window.location.pathname, html: root.innerHTML };
    }
  } catch {
    // Never block the app from mounting.
  }
}

/** The server-rendered body for this path, if this page load started on it. */
export function ssrBodyFor(path: string): string | null {
  return snapshot && snapshot.path === path ? snapshot.html : null;
}
