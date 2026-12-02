import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import { Gift, Loader2 } from "lucide-react";
import { HolidayDivider } from "@/components/HolidayLights";
import { ProductCard } from "./ProductCard";
import { useFeaturedProducts } from "@/hooks/useShopifyProducts";

export const ProductGrid = () => {
  const { t } = useLocale();
  // Shopify's real BEST_SELLING ordering (in-stock only). The old grid ranked
  // by fabricated hash-derived ratings under a "Best Sellers" heading.
  const { products, loading, error } = useFeaturedProducts(8);

  if (loading) {
    return (
      <section className="py-8 px-4">
        <div className="max-w-rail mx-auto flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-brand" />
        </div>
      </section>
    );
  }

  if (error || products.length === 0) {
    // Never render the heading over an empty grid — offer a way forward.
    return (
      <section className="py-16 px-4">
        <div className="max-w-rail mx-auto text-center space-y-3">
          <h2 className="text-3xl font-bold">{t("home.featured")}</h2>
          <p className="text-muted-foreground">
            {t("home.loadError")}{" "}
            <Link to="/category/dining" className="text-brand-accent hover:underline">
              {t("home.browseDining")}
            </Link>
            {t("home.loadErrorTail")}
          </p>
        </div>
      </section>
    );
  }

  return (
    // Christmas 2026: tinted band, centred kicker and heading, framed cards
    // with a gift tag, and an outlined "Shop All" button. The regular section
    // was white with the h2 and a text "Shop All" link on one row above bare
    // cards.
    <section className="py-16 px-4 bg-brand-tint/60">
      <div className="max-w-rail mx-auto">
        <p className="text-center text-xs font-semibold tracking-[0.2em] text-brand-accent mb-3">
          {t("home.featuredKicker")}
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">{t("home.featured")}</h2>
        <HolidayDivider className="mb-4" />
        <p className="text-center text-muted-foreground max-w-xl mx-auto mb-10">
          {t("home.featuredLead")}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.handle}`}
              className="relative block rounded-2xl bg-white p-2 pb-3 shadow-md ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-brand-accent/40"
            >
              <span className="absolute left-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-brand-accent text-white shadow-md">
                <Gift className="w-4 h-4" aria-hidden="true" />
              </span>
              <ProductCard
                name={product.name}
                price={product.price}
                originalPrice={product.originalPrice}
                fromPrice={product.fromPrice}
                image={product.image}
              />
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            to="/category/dining"
            className="inline-block rounded-full border-[1.5px] border-brand px-8 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
          >
            {t("home.shopAll")}
          </Link>
        </div>
      </div>
    </section>
  );
};
