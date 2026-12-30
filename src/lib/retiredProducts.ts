// Products taken off the store whose old links should land on the closest
// category instead of a 404 (Google results, bookmarks, shared links).
//
// middleware.ts reads this only for handles that are NOT in the live product
// list, so switching a product back on in Shopify and republishing the site
// ends its redirect. No edit needed here.
//
// 67 Max & Lily beds hidden 2026-12-30. Bunks with stairs go to their size
// page because the "with stairs" view has no twin bunk with stairs in stock.

type RetiredGroup = {
  category: string;
  subcategory?: string;
  handles: readonly string[];
};

const RETIRED_GROUPS: readonly RetiredGroup[] = [
  {
    category: 'bunk-beds',
    subcategory: 'twin-over-twin',
    handles: [
      'max-and-lily-twin-over-twin-bunk-bed-with-stairs',
      'max-and-lily-twin-over-twin-bunk-bed-in-white-with-ladder-on-end-and-storage',
      'max-and-lily-twin-over-twin-low-bunk-bed-in-blue-with-ladder',
      'mid-century-modern-twin-over-twin-low-bunk-bed',
      'mid-century-modern-twin-over-twin-bunk-bed-in-pecan-white',
      'max-and-lily-twin-over-twin-bunk-bed-with-stairs-and-storage-in-white',
      'max-and-lily-twin-over-twin-low-bunk-bed-in-white-with-staircase',
      'max-and-lily-twin-low-bunk-bed-with-ladder-on-end',
      'max-and-lily-twin-over-twin-bunk-bed-with-ladder-on-end',
      'max-and-lily-twin-over-twin-low-bunk-bed-with-curtain',
      'max-and-lily-twin-over-twin-bunk-bed-with-storage-1',
      'max-lily-modern-farmhouse-twin-over-twin-low-bunk-bed',
      'max-and-lily-modern-farmhouse-twin-over-twin-bunk-bed-with-stairs',
      'max-and-lily-twin-over-twin-bunk-bed-with-stairs-in-espresso',
      'max-and-lily-twin-over-twin-bunk-bed-in-espresso',
      'max-and-lily-twin-over-twin-low-bunk-bed',
      'max-and-lily-twin-over-twin-low-bunk-bed-with-staircase-curtain',
    ],
  },
  {
    category: 'bunk-beds',
    subcategory: 'twin-over-full',
    handles: [
      'max-and-lily-twin-over-full-bunk-bed-with-stairs',
      'max-and-lily-twin-over-full-bunk-bed-with-ladder-on-end',
      'max-and-lily-twin-over-full-bunk-bed-with-storage-and-ladder-on-end',
      'max-and-lily-modern-farmhouse-twin-over-full-bunk-bed-with-stairs-and-storage-drawers',
      'max-and-lily-twin-over-full-low-bunk-bed-with-stairs',
      'max-and-lily-twin-over-full-low-bunk-bed',
      'max-and-lily-modern-farmhouse-twin-over-full-bunk-bed-with-stairs',
      'max-and-lily-twin-over-full-bunk-bed-with-stairs-in-espresso',
      'max-and-lily-twin-over-full-bunk-bed-with-stairs-and-storage',
    ],
  },
  {
    category: 'bunk-beds',
    subcategory: 'full-over-full',
    handles: [
      'max-and-lily-full-over-full-bunk-bed-with-storage',
    ],
  },
  {
    category: 'bunk-beds',
    subcategory: 'queen-bunk',
    handles: [
      'max-and-lily-modern-farmhouse-queen-over-queen-bunk-bed-with-stairs',
      'max-lily-modern-farmhouse-twin-xl-over-queen-bunk-bed-with-stairs',
    ],
  },
  {
    category: 'bunk-beds',
    subcategory: 'l-shaped',
    handles: [
      'max-and-lily-twin-over-twin-l-shaped-bunk-bed-with-bookcase',
      'max-and-lily-full-over-queen-l-shaped-bunk-bed',
      'max-and-lily-twin-over-twin-l-shaped-bunk-bed-with-desk',
      'max-and-lily-twin-over-twin-l-shaped-low-bunk-bed-with-staircase',
      'max-and-lily-twin-over-twin-l-shaped-low-bunk-bed',
      'max-and-lily-twin-over-full-l-shaped-bunk-bed',
      'max-and-lily-twin-over-full-l-shaped-bunk-bed-with-desk',
    ],
  },
  {
    category: 'bunk-beds',
    subcategory: 'with-trundle',
    handles: [
      'max-and-lily-twin-over-full-bunk-bed-with-stairs-and-trundle',
      'max-and-lily-twin-over-twin-bunk-bed-with-stairs-and-trundle',
      'max-and-lily-twin-over-twin-bunk-bed-with-trundle-bed-and-ladder',
      'max-and-lily-twin-over-full-bunk-bed-with-trundle-and-ladder-on-end',
      'max-and-lily-modern-farmhouse-twin-over-full-bunk-bed-with-stairs-and-trundle',
    ],
  },
  {
    category: 'loft-beds',
    handles: [
      'max-and-lily-twin-low-loft-bed-with-angle-ladder',
      'max-and-lily-solid-wood-low-loft-bed-with-staircase-and-slide',
      'max-and-lily-twin-low-loft-bed-with-staircase',
      'max-and-lily-solid-wood-play-and-store-low-loft-white-wash-finish',
      'max-and-lily-twin-low-loft-bed-with-slide',
      'max-and-lily-solid-wood-low-loft-bed-with-staircase-in-grey-finish-and-curtain',
      'max-and-lily-twin-size-low-loft-bed-with-slide-and-curtain',
      'max-and-lily-soren-twin-ultra-low-loft-bed-with-bookcase',
      'max-and-lily-modern-farmhouse-twin-low-loft',
      'max-and-lily-twin-low-loft-bed-with-staircase-in-espresso',
      'max-and-lily-modern-farmhouse-twin-low-loft-bed',
      'max-and-lily-twin-low-loft-bed-with-ladder-and-curtains',
      'max-and-lily-solid-wood-play-and-store-low-loft',
    ],
  },
  {
    category: 'loft-beds',
    subcategory: 'high-loft',
    handles: [
      'max-and-lily-twin-high-loft-bed-with-bookcase',
      'max-and-lily-twin-high-loft-bed',
      'max-and-lily-twin-high-loft-bed-with-bookcase-in-clay',
    ],
  },
  {
    category: 'loft-beds',
    subcategory: 'loft-with-desk',
    handles: [
      'max-and-lily-twin-high-loft-bed-with-bookcase-and-desk',
      'max-and-lily-twin-low-loft-bed-in-white-with-desk-and-bookcase',
      'max-and-lily-twin-low-loft-bed-in-white-with-desk-and-dressers',
      'max-and-lily-twin-low-loft-bed-in-white-with-desk',
      'max-and-lily-twin-high-loft-bed-with-desk',
    ],
  },
  {
    category: 'single-beds',
    handles: [
      'max-and-lily-full-platform-bed-with-storage-drawers',
      'solid-wood-max-and-lily-twin-size-house-bed-in-white',
      'max-and-lily-twin-bed-with-slatted-headboard-and-storage',
      'max-and-lily-classic-twin-floor-bed',
      'max-and-lily-mid-century-modern-queen-size-bed',
    ],
  },
];

const RETIRED: ReadonlyMap<string, RetiredGroup> = new Map(
  RETIRED_GROUPS.flatMap((g) => g.handles.map((h) => [h, g] as const))
);

/** Where a retired product's old link should go, or undefined if it isn't one. */
export function retiredProductTarget(
  handle: string
): { category: string; subcategory?: string } | undefined {
  return RETIRED.get(handle);
}
