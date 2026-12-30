import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import { ArrowRight } from "lucide-react";
import type { MessageKey } from "@/i18n/messages";
import { cdnImage, cdnSrcSet } from "@/lib/imageProxy";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";

// Mirrors the top-nav category structure: Dining · Living · Bedroom ·
// Storage & Accessories. Bedroom is the aggregate category (bunk/loft/single
// have tabs on its category page). All imagery on Forgali's own Shopify CDN.
// `match` lists the product categories each card covers, the same grouping
// the category pages use (Bedroom aggregates the three bed categories).
//
// Phones: framed square cards, two per row. From md up (owner's pick,
// 2026-12-26) the photos fill the tiles edge to edge: Dining tall on the left,
// Living wide on the right, Bedroom and Storage under it. `tile` places each
// one, `focus` moves the crop where the tile is far from the photo's square
// shape, and `sizes` matches the width the tile really gets.
const HALF_TILE = "50vw";
const QUARTER_TILE = "(max-width: 767px) 50vw, 25vw";

const categories: Array<{
  name: MessageKey;
  href: string;
  match: string[];
  sub: MessageKey[];
  image: string;
  sizes: string;
  tile?: string;
  focus?: string;
}> = [
  {
    name: "nav.dining",
    href: "/category/dining",
    match: ["dining"],
    sub: ["nav.diningTables", "nav.diningChairs", "nav.diningBenches"],
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/3400388400-155__1.jpg?v=1783608444",
    sizes: HALF_TILE,
    tile: "md:row-span-2",
  },
  {
    name: "nav.living",
    href: "/category/living",
    match: ["living"],
    sub: ["nav.coffeeTables", "nav.consoleTables", "nav.sideboards"],
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2600567600-016__1.jpg?v=1783608423",
    sizes: HALF_TILE,
    tile: "md:col-span-2",
    focus: "md:object-[50%_78%]",
  },
  {
    name: "nav.bedroom",
    href: "/category/bedroom",
    match: ["bunk-beds", "loft-beds", "single-beds"],
    sub: ["nav.bunkBeds", "nav.loftBeds", "nav.singleBeds"],
    // Harbor Canopy Bed, King, Walnut: same photo as the Bedroom menu (Header.tsx).
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/3700225300-458__2.jpg?v=1787945313",
    sizes: QUARTER_TILE,
  },
  {
    name: "nav.storage",
    href: "/category/accessories",
    match: ["accessories"],
    sub: ["nav.dressersStorage", "nav.nightstands", "nav.desks"],
    // Mid-Century Modern Cubby Night Stand, Pecan: same photo as the menu (Header.tsx).
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/e1d031d8-2000210000-007__2.jpg?v=1773962158",
    sizes: QUARTER_TILE,
  },
];

export const FeaturedCategories = () => {
  const { t, money } = useLocale();
  const { products } = useShopifyProducts();
  // Lowest live price in each category, straight from the shared catalog.
  // Undefined until the catalog loads (or if it fails), and then the "From"
  // line is simply left out: no hardcoded fallback price.
  const fromPrice = (match: string[]) => {
    const prices = products
      .filter((p) => match.includes(p.category) && p.price > 0)
      .map((p) => p.price);
    return prices.length ? Math.min(...prices) : undefined;
  };
  return (
    <section className="py-16 px-4 md:bg-brand-tint md:px-7 md:py-9">
      <div className="max-w-[1920px] mx-auto">
        <div className="md:mb-5 md:flex md:flex-wrap md:items-baseline md:gap-x-5">
          <p className="text-center text-xs font-semibold tracking-[0.2em] text-brand-accent mb-3 md:mb-1 md:w-full md:text-left">
            {t("home.categoryKicker")}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-3 md:mb-0 md:text-left">{t("home.shopByCategory")}</h2>
          <p className="text-center text-muted-foreground max-w-xl mx-auto mb-10 md:mx-0 md:mb-0 md:max-w-none md:text-left">
            {t("home.categoryLead")}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-[2fr_1fr_1fr] md:grid-rows-[repeat(2,clamp(210px,18vw,370px))]">
          {categories.map((category) => {
            const from = fromPrice(category.match);
            return (
            <Link
              key={category.name}
              to={category.href}
              className={`group grid grid-cols-1 content-start rounded-2xl bg-white p-2 shadow-md ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-brand-accent/40 md:grid-rows-[1fr_auto] md:overflow-hidden md:p-0 ${category.tile ?? ""}`}
            >
              {/* The photo shares its grid cell with the name below it. From md
                  up it also spans the sub-category row, so the photo fills the
                  whole tile and all the text sits on it. */}
              <div className="relative col-start-1 row-start-1 aspect-square rounded-xl overflow-hidden bg-brand-tint md:row-end-3 md:aspect-auto md:rounded-none">
                <img
                  src={cdnImage(category.image, 600)}
                  srcSet={cdnSrcSet(category.image, [300, 450, 600, 900, 1200, 1600, 2000])}
                  sizes={category.sizes}
                  alt={t(category.name)}
                  className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${category.focus ?? ""}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand/80 via-transparent to-transparent md:from-brand/90 md:via-brand/45 md:via-40% md:to-80%" />
              </div>
              <div className="relative col-start-1 row-start-1 self-end px-4 pb-3 md:px-5 md:pb-4 lg:pb-0">
                <h3 className="text-white font-bold text-lg leading-tight md:text-xl md:leading-tight xl:text-2xl xl:leading-tight 2xl:text-3xl 2xl:leading-tight">{t(category.name)}</h3>
                {from !== undefined && (
                  <p className="mt-0.5 text-sm font-semibold text-brand-accent-light">
                    {t("from")}{money(from)}
                  </p>
                )}
              </div>
              {/* Left out on tablets: the two small tiles are too narrow for it. */}
              <div className="relative col-start-1 row-start-2 flex items-center justify-between gap-2 px-2 pt-3 pb-2 md:hidden lg:flex lg:px-5 lg:pt-1 lg:pb-4">
                <p className="text-xs md:text-sm text-muted-foreground leading-snug lg:text-white/90">
                  {category.sub.map((key, i) => (
                    <span key={key}>
                      {i > 0 ? " · " : ""}
                      <span className="whitespace-nowrap">{t(key)}</span>
                    </span>
                  ))}
                </p>
                <span className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand transition-colors group-hover:bg-brand-accent group-hover:text-white">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
