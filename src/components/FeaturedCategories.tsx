import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import { Gift, ArrowRight } from "lucide-react";
import { HolidayDivider } from "@/components/HolidayLights";
import type { MessageKey } from "@/i18n/messages";
import { cdnImage, cdnSrcSet, CARD_SIZES } from "@/lib/imageProxy";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";

// Mirrors the top-nav category structure: Dining · Living · Bedroom ·
// Storage & Accessories. Bedroom is the aggregate category (bunk/loft/single
// have tabs on its category page). All imagery on Forgali's own Shopify CDN.
// `match` lists the product categories each card covers, the same grouping
// the category pages use (Bedroom aggregates the three bed categories).
const categories: Array<{ name: MessageKey; href: string; match: string[]; sub: MessageKey[]; image: string }> = [
  {
    name: "nav.dining",
    href: "/category/dining",
    match: ["dining"],
    sub: ["nav.diningTables", "nav.diningChairs", "nav.diningBenches"],
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/3400388400-155__1.jpg?v=1783608444",
  },
  {
    name: "nav.living",
    href: "/category/living",
    match: ["living"],
    sub: ["nav.coffeeTables", "nav.consoleTables", "nav.sideboards"],
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2600567600-016__1.jpg?v=1783608423",
  },
  {
    name: "nav.bedroom",
    href: "/category/bedroom",
    match: ["bunk-beds", "loft-beds", "single-beds"],
    sub: ["nav.bunkBeds", "nav.loftBeds", "nav.singleBeds"],
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/88ebbdad-195271-181__2.jpg?v=1773962026",
  },
  {
    name: "nav.storage",
    href: "/category/accessories",
    match: ["accessories"],
    sub: ["nav.dressersStorage", "nav.nightstands", "nav.desks"],
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/99a332ac-solid-wood-max-and-lily-6-drawer-dresser-in-white-finish.jpg?v=1773961846",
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
    <section className="py-16 px-4">
      <div className="max-w-rail mx-auto">
        {/* Christmas 2026: kicker, lead and framed cards with a gift tag and
            three sub-category names each. The regular section was just the
            h2 (mb-12) over four bare image tiles. */}
        <p className="text-center text-xs font-semibold tracking-[0.2em] text-brand-accent mb-3">
          {t("home.categoryKicker")}
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">{t("home.shopByCategory")}</h2>
        <HolidayDivider className="mb-4" />
        <p className="text-center text-muted-foreground max-w-xl mx-auto mb-10">
          {t("home.categoryLead")}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category) => {
            const from = fromPrice(category.match);
            return (
            <Link
              key={category.name}
              to={category.href}
              className="group rounded-2xl bg-white p-2 shadow-md ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-brand-accent/40"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-brand-tint">
                <img
                  src={cdnImage(category.image, 600)}
                  srcSet={cdnSrcSet(category.image, [300, 450, 600, 900])}
                  sizes={CARD_SIZES}
                  alt={t(category.name)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand/80 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-accent text-white shadow-md">
                  <Gift className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-white font-bold text-lg md:text-xl leading-tight">{t(category.name)}</h3>
                  {from !== undefined && (
                    <p className="mt-0.5 text-sm font-semibold text-brand-accent-light">
                      {t("from")}{money(from)}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-2 pt-3 pb-2">
                <p className="text-xs md:text-sm text-muted-foreground leading-snug">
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
