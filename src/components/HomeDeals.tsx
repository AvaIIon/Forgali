import { useMemo } from "react";
import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import { HolidayDivider } from "@/components/HolidayLights";
import { CategoryProductCard } from "@/components/CategoryProductCard";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";

// Sale row right under the hero, desktop and tablet only. Contentsquare
// (Nov 7 to Dec 6, 2026): 80% of desktop homepage visits left without a
// second page, the two hero buttons got almost no clicks, and the clicks that
// did happen went to the logo, the search box and the sale link in the nav.
// The sale itself only showed up as products far down the page.
//
// Same rules as /smart-deals: a real compare-at price above the price, and
// Storage & Accessories left out. In stock only. Each room (Dining, Living,
// Bedroom) gives its biggest markdown first, then the rooms' runners-up fill
// the row, so one room can't take every card. Most of the catalog shares one
// percentage, so within a room ties go to the larger dollar saving, and
// between runners-up a tie goes to the earlier room below. Renders nothing
// while the catalog loads or when fewer than four pieces are on sale.
const ROOMS: string[][] = [["dining"], ["living"], ["bunk-beds", "loft-beds", "single-beds"]];
const SHOWN = 4;

type Priced = { price: number; originalPrice?: number };
const saving = (p: Priced) => (p.originalPrice ? p.originalPrice - p.price : 0);
const percent = (p: Priced) => (p.originalPrice ? Math.round((saving(p) / p.originalPrice) * 100) : 0);
const bestFirst = (a: Priced, b: Priced) => percent(b) - percent(a) || saving(b) - saving(a);

export const HomeDeals = () => {
  const { t } = useLocale();
  const { products } = useShopifyProducts();

  const deals = useMemo(() => {
    const onSale = products.filter(p => p.availableForSale && p.originalPrice && p.originalPrice > p.price);
    const byRoom = ROOMS.map(categories => onSale.filter(p => categories.includes(p.category)).sort(bestFirst));
    const leaders = byRoom.flatMap(room => room.slice(0, 1));
    const runnersUp = byRoom.flatMap(room => room.slice(1, 2)).sort((a, b) => percent(b) - percent(a));
    return [...leaders.sort(bestFirst), ...runnersUp].slice(0, SHOWN);
  }, [products]);

  if (deals.length < SHOWN) return null;

  return (
    <section className="hidden md:block border-b border-border px-4 pt-10 pb-12">
      <div className="max-w-rail mx-auto">
        <p className="text-center text-xs font-semibold tracking-[0.2em] text-brand-accent mb-3">
          {t("home.dealsKicker")}
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">{t("deals.title")}</h2>
        <HolidayDivider className="mb-4" />
        <p className="text-center text-muted-foreground max-w-xl mx-auto mb-8">
          {t("home.dealsLead")}
        </p>
        <div className="grid grid-cols-4 gap-6">
          {deals.map(product => (
            <div
              key={product.id}
              className="rounded-2xl bg-white p-2 pb-3 shadow-md ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-brand-accent/40"
            >
              <CategoryProductCard product={product} />
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            to="/smart-deals"
            className="inline-block rounded-full bg-brand-accent px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-accent-hover"
          >
            {t("home.dealsSeeAll")}
          </Link>
        </div>
      </div>
    </section>
  );
};
