import { useMemo } from "react";
import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import { CategoryProductCard } from "@/components/CategoryProductCard";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";
import type { ConvertedProduct } from "@/services/shopifyService";
import { SalePanelArt } from "@/components/SaleTheme";
import { displaySummary } from "@/lib/reviews";
import { saleCopy } from "@/lib/saleCode";

// Sale row right under the hero, desktop and tablet only. Contentsquare
// (Nov 7 to Dec 6, 2026): 80% of desktop homepage visits left without a
// second page, the two hero buttons got almost no clicks, and the clicks that
// did happen went to the logo, the search box and the sale link in the nav.
// The sale itself only showed up as products far down the page.
//
// Same rules as /smart-deals: a real compare-at price above the price, and
// Storage & Accessories left out. In stock only, and well reviewed only
// (owner's request, 2026-12-23): at least MIN_AVERAGE stars from at least
// MIN_REVIEWS reviews, the same rating the card prints. Each room (Dining,
// Living, Bedroom) gives its biggest markdown first, then the best of the
// rooms' runners-up fills the row, so one room can't take every card. Most of
// the catalog shares one percentage, so ties go to the piece with more
// reviews, then to the larger dollar saving. Sizes and sets of one design
// share the same reviews, so a runner-up with its room leader's exact rating
// is skipped: it would be the same piece twice.
//
// If fewer than four pieces qualify (reviews paused in lib/reviews.ts, for
// example) the row falls back to every piece on sale, with a lead line that
// says nothing about ratings. Renders nothing while the catalog loads or when
// fewer than four pieces are on sale.
//
// Layout (owner's pick, 2026-12-26: the centred heading, narrow rail and
// button underneath left too much empty space): from xl up, a dark panel with
// the heading and button sits beside the four cards. Below xl the panel would
// squeeze the cards, so the same block becomes one heading row above them.
const ROOMS: string[][] = [["dining"], ["living"], ["bunk-beds", "loft-beds", "single-beds"]];
const SHOWN = 4;
const MIN_AVERAGE = 4.7;
const MIN_REVIEWS = 25;

const saving = (p: ConvertedProduct) => (p.originalPrice ? p.originalPrice - p.price : 0);
const percent = (p: ConvertedProduct) => (p.originalPrice ? Math.round((saving(p) / p.originalPrice) * 100) : 0);
const reviewCount = (p: ConvertedProduct) => displaySummary(p.handle).count;
const bestFirst = (a: ConvertedProduct, b: ConvertedProduct) =>
  percent(b) - percent(a) || reviewCount(b) - reviewCount(a) || saving(b) - saving(a);

const wellReviewed = (p: ConvertedProduct) => {
  const { average, count } = displaySummary(p.handle);
  return average >= MIN_AVERAGE && count >= MIN_REVIEWS;
};
const sameReviews = (a: ConvertedProduct, b: ConvertedProduct) => {
  const x = displaySummary(a.handle);
  const y = displaySummary(b.handle);
  return x.count > 0 && x.count === y.count && x.average === y.average;
};

const pickRow = (pool: ConvertedProduct[]) => {
  const byRoom = ROOMS.map(categories => pool.filter(p => categories.includes(p.category)).sort(bestFirst));
  const leaders = byRoom.flatMap(room => room.slice(0, 1));
  const runnersUp = byRoom.flatMap(([leader, ...rest]) => rest.filter(p => !sameReviews(p, leader)).slice(0, 1));
  return [...leaders.sort(bestFirst), ...runnersUp.sort(bestFirst)].slice(0, SHOWN);
};

export const HomeDeals = () => {
  const { t } = useLocale();
  const { products } = useShopifyProducts();
  const copy = saleCopy();

  const { deals, rated } = useMemo(() => {
    const onSale = products.filter(p => p.availableForSale && p.originalPrice && p.originalPrice > p.price);
    const best = pickRow(onSale.filter(wellReviewed));
    return best.length === SHOWN ? { deals: best, rated: true } : { deals: pickRow(onSale), rated: false };
  }, [products]);

  if (deals.length < SHOWN) return null;

  return (
    <section className="hidden md:block px-7 py-7">
      <div className="mx-auto max-w-[1920px] xl:grid xl:grid-cols-[clamp(272px,20vw,380px)_minmax(0,1fr)] xl:gap-4">
        {/* During a seasonal sale the panel's art (SaleTheme.tsx) takes the
            kicker's place from xl up, and the text keeps clear of it: extra
            padding under the tape, or set at the foot below the rings. */}
        <div
          className={`mb-5 grid grid-cols-[auto_1fr_auto] items-center gap-x-5 xl:mb-0 xl:flex xl:flex-col xl:items-start xl:relative xl:overflow-hidden xl:rounded-2xl xl:bg-brand xl:p-6 2xl:p-8 ${
            copy.theme === "newYear" ? "xl:justify-end" : "xl:justify-center"
          } ${copy.theme === "boxing" ? "xl:pt-20 2xl:pt-20" : ""}`}
        >
          <SalePanelArt />
          <p
            className={`col-span-3 mb-1 text-xs font-semibold tracking-[0.2em] text-brand-accent xl:mb-3 xl:text-brand-accent-light ${
              copy.theme ? "xl:hidden" : ""
            }`}
          >
            {t("home.dealsKicker")}
          </p>
          <h2 className="text-4xl font-bold xl:mb-4 xl:text-white 2xl:text-5xl">{t(copy.theme ? copy.sale : "deals.title")}</h2>
          <p className="text-muted-foreground xl:mb-6 xl:text-white/80">
            {t(rated ? "home.dealsLeadRated" : "home.dealsLead")}
          </p>
          <Link
            to="/smart-deals"
            className="inline-block whitespace-nowrap rounded-full bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-accent-hover"
          >
            {t("home.dealsSeeAll")}
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {deals.map(product => (
            <div
              key={product.id}
              className="rounded-2xl bg-white p-2 pb-3 shadow-md ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-brand-accent/40"
            >
              <CategoryProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
