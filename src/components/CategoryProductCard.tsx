import { Gift, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { Link } from "@/i18n/router";
import { useState } from "react";
import type { ConvertedProduct } from "@/services/shopifyService";
import { getFinishColor } from "@/lib/finishColors";
import { cdnImage, cdnSrcSet, CARD_SIZES } from "@/lib/imageProxy";

interface CategoryProductCardProps {
  product: ConvertedProduct;
}

export const CategoryProductCard = ({ product }: CategoryProductCardProps) => {
  const { t, money } = useLocale();
  // Use finishes array for color swatches
  const finishes = product.finishes || [];
  const displayFinishes = finishes.slice(0, 4);
  const remainingFinishes = finishes.length - 4;
  
  const [imageError, setImageError] = useState(false);
  const [imageSrc, setImageSrc] = useState(product.image);

  const handleImageError = () => {
    if (!imageError && product.images && product.images.length > 0 && product.images[0] !== product.image) {
      setImageSrc(product.images[0]);
      setImageError(true);
    } else if (imageSrc && !imageSrc.includes('placeholder')) {
      setImageSrc('/placeholder.svg');
    }
  };

  // Use handle for the product link
  const productUrl = `/product/${product.handle}`;

  return (
    <Link to={productUrl} className="group block">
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
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-brand-accent text-white text-xs font-semibold px-3 py-1.5 rounded-full z-10">
            <Gift className="w-3.5 h-3.5" aria-hidden="true" />
            {t("product.sale")}
          </span>
        )}
        <img
          src={cdnImage(imageSrc, 600)}
          srcSet={cdnSrcSet(imageSrc, [300, 450, 600, 900])}
          sizes={CARD_SIZES}
          alt={product.name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
            !product.availableForSale ? "opacity-60 blur-[1px]" : ""
          }`}
          onError={handleImageError}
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
      
      {/* Finish swatches */}
      {displayFinishes.length > 0 && (
        <div className="flex items-center gap-1.5 mb-2">
          {displayFinishes.map((finish, index) => (
            <div
              key={index}
              className="w-6 h-6 rounded-full border border-border"
              style={{ backgroundColor: getFinishColor(finish) }}
              title={finish}
            />
          ))}
          {remainingFinishes > 0 && (
            <span className="text-xs text-muted-foreground">+{remainingFinishes}</span>
          )}
        </div>
      )}
      
      {/* Price — cheapest variant; "From" when the product spans price points.
          Strikethrough only when the pairing is unambiguous (single price
          point), never borrowed from a different variant. */}
      <div className="flex items-center gap-2">
        <span className="text-brand-accent font-bold">
          {product.fromPrice ? t("from") : ""}{money(product.price)}
        </span>
        {product.originalPrice && !product.fromPrice && (
          <span className="text-muted-foreground line-through text-sm">
            {money(product.originalPrice)}
          </span>
        )}
      </div>
    </Link>
  );
};
