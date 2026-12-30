import { Star, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { Link } from "@/i18n/router";
import { useState } from "react";
import type { ConvertedProduct } from "@/services/shopifyService";
import { getVariantImages } from "@/services/shopifyService";
import { optionValueLabel } from "@/i18n/messages";
import { getFinishColor } from "@/lib/finishColors";
import { cardPhoto } from "@/lib/cardPhoto";
import { soldOutLast, valueSoldOut } from "@/lib/variantStock";
import { SoldOutCross } from "@/components/SoldOutCross";
import { cdnImage, cdnSrcSet, CARD_SIZES } from "@/lib/imageProxy";
import { displaySummary, formatAverage } from "@/lib/reviews";
import { SaleIcon } from "@/components/SaleTheme";

interface CategoryProductCardProps {
  product: ConvertedProduct;
}

export const CategoryProductCard = ({ product }: CategoryProductCardProps) => {
  const { t, money, locale } = useLocale();
  // Use finishes array for color swatches
  const finishes = product.finishes || [];
  
  // Photos that failed to load, so the card moves on to the next one.
  const [brokenSrcs, setBrokenSrcs] = useState<string[]>([]);
  const usable = (src?: string | null): src is string => !!src && !brokenSrcs.includes(src);
  const imageSrc =
    [cardPhoto(product), product.image, product.images?.[0]].find(usable) ?? "/placeholder.svg";

  // Use handle for the product link
  const productUrl = `/product/${product.handle}`;

  // Finish swatches open the product in THAT finish (?finish=, which the
  // product page already honours). They used to be plain dots inside the card
  // link, so tapping Cashew opened the default Hazelnut; Contentsquare showed
  // phone shoppers tapping them on category pages (Nov 7 to Dec 6, 2026).
  // Swatch names come from tags and option values, so match the real option
  // value case-insensitively before linking or picking photos.
  const finishOption = product.variants
    .flatMap(v => v.options)
    .find(o => ["finish", "color", "wood finish"].includes(o.name.toLowerCase()))?.name;
  const optionValueFor = (finish: string) =>
    product.variants
      .flatMap(v => v.options)
      .find(o => o.name === finishOption && o.value.toLowerCase() === finish.toLowerCase())?.value;
  const finishSoldOut = (finish: string) => {
    const value = optionValueFor(finish);
    return !!value && !!finishOption && valueSoldOut(product.variants, finishOption, value);
  };
  // Sold-out finishes go last, so the four dots on the card are ones to buy.
  const displayFinishes = soldOutLast(finishes, finishSoldOut).slice(0, 4);
  const remainingFinishes = finishes.length - 4;
  const finishLabel = (value: string) =>
    optionValueLabel(locale, value, finishOption ? product.optionLabels?.options[finishOption]?.values[value] : undefined);

  // Desktop: hovering a swatch previews that finish's first photo on the card.
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const previewFinish = (finish: string) => {
    const value = optionValueFor(finish);
    const first = value ? getVariantImages(product, value)[0] : undefined;
    setPreviewSrc(first || null);
  };
  const shownSrc = usable(previewSrc) ? previewSrc : imageSrc;

  // Same rating the product page shows (own reviews plus the maker's).
  const rating = displaySummary(product.handle);

  return (
    <div className="group block">
      <Link to={productUrl} className="block">
        {/* isolate: keep the badge/heart z-indexes scoped to this card so they
            can't paint over page chrome like the sticky subcategory bar */}
        <div className="relative isolate aspect-square overflow-hidden rounded-lg mb-3 bg-secondary">
          {product.badge === "new" && (
            <span className="absolute top-3 left-3 bg-brand text-white text-xs font-semibold px-3 py-1.5 rounded-full z-10">
              {t("product.new")}
            </span>
          )}
          {product.badge === "bestseller" && (
            <span className="absolute top-3 left-3 bg-brand text-white text-xs font-semibold px-3 py-1.5 rounded-full z-10">
              {t("product.bestSeller")}
            </span>
          )}
          {product.badge === "sale" && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full z-10">
              <SaleIcon className="h-3.5 w-3.5" />
              {t("product.sale")}
            </span>
          )}
          <img
            src={cdnImage(shownSrc, 600)}
            srcSet={cdnSrcSet(shownSrc, [300, 450, 600, 900])}
            sizes={CARD_SIZES}
            alt={product.name}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              !product.availableForSale ? "opacity-60 blur-[1px]" : ""
            }`}
            onError={() => setBrokenSrcs(prev => (prev.includes(shownSrc) ? prev : [...prev, shownSrc]))}
            loading="lazy"
          />
          {/* Out of stock overlay */}
          {!product.availableForSale && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/10 z-10">
              <div className="bg-white/90 rounded-full p-3 shadow-lg">
                <X className="w-8 h-8 text-gray-500" strokeWidth={2.5} />
              </div>
            </div>
          )}
        </div>
      
        <h3 className="font-medium text-sm mb-2 line-clamp-2 group-hover:text-brand-accent transition-colors">
          {product.name}
        </h3>
      </Link>

      {/* Finish swatches: each one links to the product in that finish. The
          padding keeps the 24px dot but gives a 28px tap target. */}
      {displayFinishes.length > 0 && (
        <div className="flex items-center gap-1 mb-2" onMouseLeave={() => setPreviewSrc(null)}>
          {displayFinishes.map((finish, index) => {
            const value = optionValueFor(finish);
            const soldOut = finishSoldOut(finish);
            const label = `${finishLabel(value || finish)}${soldOut ? `, ${t("pdp.outOfStock")}` : ""}`;
            return (
              <Link
                key={index}
                to={value ? `${productUrl}?finish=${encodeURIComponent(value)}` : productUrl}
                onMouseEnter={() => previewFinish(finish)}
                onFocus={() => previewFinish(finish)}
                aria-label={`${product.name}: ${label}`}
                title={label}
                className="p-0.5 rounded-full hover:ring-2 hover:ring-brand focus-visible:ring-2 focus-visible:ring-brand transition-shadow"
              >
                <span
                  className="relative block w-6 h-6 rounded-full border border-border"
                  style={{ backgroundColor: getFinishColor(finish) }}
                >
                  {soldOut && <SoldOutCross />}
                </span>
              </Link>
            );
          })}
          {remainingFinishes > 0 && (
            <Link to={productUrl} className="text-xs text-muted-foreground hover:text-foreground">+{remainingFinishes}</Link>
          )}
        </div>
      )}

      <Link to={productUrl} className="block">
        {rating.count > 0 && (
          <p
            className="flex items-center gap-1 mb-1 text-xs text-muted-foreground"
            aria-label={t("card.rating", { average: formatAverage(rating.average), count: rating.count })}
          >
            <Star className="w-3.5 h-3.5 fill-current text-brand-accent" aria-hidden="true" />
            <span className="font-semibold text-foreground" aria-hidden="true">{formatAverage(rating.average)}</span>
            <span aria-hidden="true">({rating.count})</span>
          </p>
        )}
        {/* Price — cheapest variant; "From" when the product spans price points.
            The strikethrough is that same variant's compare-at (paired in
            shopifyService), never borrowed from a different variant. */}
        <div className="flex items-center gap-2">
          <span className="text-brand-accent font-bold">
            {product.fromPrice ? t("from") : ""}{money(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-muted-foreground line-through text-sm">
              {money(product.originalPrice)}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
};
