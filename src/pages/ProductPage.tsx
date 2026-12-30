import { useState, useMemo, useEffect, useRef } from "react";
import { useLocale } from "@/i18n/LocaleContext";
import { categoryName, optionNameLabel, optionValueLabel, subcategoryName } from "@/i18n/messages";
import { useParams, Link, useSearchParams } from "@/i18n/router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Seo } from "@/components/Seo";
import { Check, Truck, Shield, Lock, RotateCcw, Minus, Plus, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { SALE_CODE_PERCENT, saleCode, saleCodeActive } from "@/lib/saleCode";
import { Button } from "@/components/ui/button";
import { ProductInfoTabs } from "@/components/ProductInfoTabs";
import { useCart } from "@/context/CartContext";
import { useShopifyProduct, useShopifyProducts, getRelatedProducts } from "@/hooks/useShopifyProducts";
import { getVariantImages, ConvertedProduct } from "@/services/shopifyService";
import { getFinishColor } from "@/lib/finishColors";
import { choiceSoldOut, selectionAfterClick, soldOutLast, valueSoldOut } from "@/lib/variantStock";
import { cardPhoto, withCardPhoto } from "@/lib/cardPhoto";
import { SoldOutCross } from "@/components/SoldOutCross";
import { mainSize } from "@/lib/mainSize";
import { findSizeSiblings, isSizeLikeOption, sizeLabel } from "@/lib/sizeSiblings";
import { cdnImage, cdnSrcSet, CARD_SIZES } from "@/lib/imageProxy";
import { categorySubcategories, productMatchesSubcategory } from "@/lib/subcategories";
import { trackPinterest } from "@/lib/pinterest";
import { trackMeta } from "@/lib/meta";
import { OFFER_TERMS_JSONLD } from "@/lib/merchantPolicy";
import { guidesForProduct } from "@/lib/guides";
import { ssrBodyFor } from "@/lib/ssrSnapshot";
import { ProductReviews, Stars } from "@/components/ProductReviews";
import {
  REVIEWS_PAUSED,
  SYNDICATED_JSONLD_LIMIT,
  displaySummary,
  formatAverage,
  isValidReview,
  leadDescription,
  ratingForSnippet,
  reviewJsonLd,
  syndicatedBreakdown,
  syndicatedReviewsUrl,
  type ProductReview,
} from "@/lib/reviews";

const MAX_QUANTITY = 10;

// The main gallery <img> and the preloader below MUST agree on these, or the
// browser picks a different srcSet candidate than the one that was warmed and
// the preload is wasted.
const MAIN_IMAGE_WIDTHS = [600, 800, 1000, 1400];
const MAIN_IMAGE_SIZES = "(max-width: 1024px) 100vw, 60vw";

const FINISH_OPTION_NAMES = ["finish", "color", "wood finish"];
const isFinishLike = (name: string) => FINISH_OPTION_NAMES.includes(name.toLowerCase());

const ProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useLocale();
  const { product, loading, error, detailLoaded, notFound } = useShopifyProduct(id);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-brand" />
          <p className="text-muted-foreground">{t("pdp.loading")}</p>
        </div>
        <Footer />
      </div>
    );
  }

  // The Storefront request failed, but the product is not confirmed missing.
  // Show the product content the server already rendered and render NO <Seo>,
  // so the server head (title, canonical, Product JSON-LD) stays as it is.
  // This used to fall through to the noindex view below, and one failed
  // request during a Google render took a live product out of the index.
  const serverBody = error && !notFound && !product ? ssrBodyFor(window.location.pathname) : null;
  if (serverBody) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-[800px] mx-auto px-4 pt-6">
          <div className="rounded-md border border-border bg-muted/40 px-4 py-3 flex flex-wrap items-center gap-3">
            <p className="text-sm flex-1 min-w-[200px]">{t("pdp.liveLoadFailed")}</p>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              {t("pdp.reloadPage")}
            </Button>
          </div>
        </div>
        <div dangerouslySetInnerHTML={{ __html: serverBody }} />
        <Footer />
      </div>
    );
  }

  // Error or not found state. The Seo noindex matters: dead product URLs
  // otherwise serve a 200 shell that keeps the PREVIOUS route's title,
  // canonical, and product JSON-LD — indexable ghost pages.
  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Seo
          title={notFound ? t("pdp.notFoundSeoTitle") : t("pdp.errorSeoTitle")}
          description={t("pdp.notFoundSeoDescription")}
          path={`/product/${id ?? ""}`}
          noindex
        />
        <Header />
        <div className="flex flex-col items-center justify-center py-32 gap-4 px-4 text-center">
          <h1 className="text-2xl font-bold">
            {notFound ? t("pdp.notFoundTitle") : t("pdp.errorTitle")}
          </h1>
          <p className="text-muted-foreground text-lg max-w-md">
            {notFound ? t("pdp.notFoundBody") : t("pdp.errorBody")}
          </p>
          <div className="flex gap-4 flex-wrap justify-center">
            <Link to="/category/dining" className="text-brand-accent hover:underline">
              {t("common.shopDining")}
            </Link>
            <Link to="/category/living" className="text-brand-accent hover:underline">
              {t("common.shopLiving")}
            </Link>
            <Link to="/category/bedroom" className="text-brand-accent hover:underline">
              {t("common.shopBedroom")}
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Keyed by product id so ALL local state (quantity, selections, image index,
  // image errors) resets when navigating between products — reused state let a
  // stale quantity of 3 carry over onto the next PDP.
  return <ProductView key={product.id} product={product} detailLoaded={detailLoaded} />;
};

const ProductView = ({ product, detailLoaded }: { product: ConvertedProduct; detailLoaded: boolean }) => {
  const { t, money, locale } = useLocale();
  const { products: allProducts } = useShopifyProducts();
  const { addToCart } = useCart();

  // ?finish=Black is set by the size row's links, so switching 47" -> 38" keeps
  // the finish the shopper had picked whenever that size comes in it.
  const [searchParams] = useSearchParams();
  const requestedFinish = searchParams.get("finish");

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());

  // Phone buy bar. Contentsquare (Nov 7 to Dec 6, 2026): on phones only 55% of
  // product-page visitors scroll to the price and 45% to the Add to Cart row,
  // because the gallery fills the first screen. The bar below pins the price
  // and Add to Cart to the bottom of the screen whenever the real row is out
  // of view (before it and after it), and slides away while the row shows.
  const buyRowRef = useRef<HTMLDivElement>(null);
  const [buyRowVisible, setBuyRowVisible] = useState(true);
  useEffect(() => {
    const el = buyRowRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setBuyRowVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pinterest 'pagevisit' — once per product (this view is keyed by product.id).
  // Priced like the feed: the variant the page auto-selects on load.
  useEffect(() => {
    const shown = product.variants.find(v => v.availableForSale) ?? product.variants[0];
    trackPinterest("pagevisit", {
      line_items: [{
        product_id: product.handle,
        product_name: product.name,
        product_price: shown?.price ?? product.price,
        product_category: product.productType,
      }],
    });
    trackMeta("ViewContent", {
      value: shown?.price ?? product.price,
      currency: "CAD",
      content_type: "product",
      content_ids: [product.handle],
      content_name: product.name,
      content_category: product.productType,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resolve the product's subcategory with the SAME matcher the tabs use, so
  // the breadcrumb can never link to a tab that would render empty.
  const breadcrumbSub = useMemo(
    () =>
      (categorySubcategories[product.category] ?? []).find(sub =>
        productMatchesSubcategory(product, sub.slug)
      ) ?? null,
    [product]
  );

  // Buying guides for this piece (src/lib/guides.ts): the same list
  // middleware.ts prints in the crawler body, keyed by the breadcrumb
  // subcategory so the two never disagree.
  const buyingGuides = useMemo(
    () => guidesForProduct(product.category, breadcrumbSub?.slug ?? null),
    [product.category, breadcrumbSub]
  );

  // Every real product option gets a selector (finish swatches, size/quantity/
  // feature pills). The old page recognized only a "finish" axis and silently
  // added variants[0] for anything else — 42 products' variants were
  // unreachable and could ship the wrong item.
  const options = useMemo(
    () => (product.options ?? []).filter(o => o.values.length > 0 && !o.values.includes("Default Title")),
    [product]
  );

  const [selections, setSelections] = useState<Record<string, string>>(() => {
    const wanted = requestedFinish?.trim().toLowerCase();
    const hasWantedFinish = (v: ConvertedProduct["variants"][number]) =>
      !!wanted && v.options.some(o => isFinishLike(o.name) && o.value.toLowerCase() === wanted);
    const requested = wanted
      ? product.variants.find(v => v.availableForSale && hasWantedFinish(v)) ?? product.variants.find(hasWantedFinish)
      : undefined;
    const first = requested ?? product.variants.find(v => v.availableForSale) ?? product.variants[0];
    const init: Record<string, string> = {};
    first?.options.forEach(o => {
      if (o.value !== "Default Title") init[o.name] = o.value;
    });
    return init;
  });

  const variantMatches = (variant: ConvertedProduct["variants"][number], sel: Record<string, string>) =>
    Object.entries(sel).every(([name, value]) =>
      variant.options.some(o => o.name === name && o.value === value)
    );

  const resolvedVariant = useMemo(() => {
    if (options.length === 0) return product.variants[0];
    return product.variants.find(v => variantMatches(v, selections));
  }, [product, options, selections]);

  // The rules (keep the other choices, never land a colour on a sold-out set
  // when another set of it is in stock) live in src/lib/variantStock.ts.
  const handleSelect = (optionName: string, value: string) =>
    setSelections(selectionAfterClick(product.variants, selections, optionName, value, isFinishLike(optionName)));

  // Option names/values stay English for matching (variants, swatches, gallery);
  // these two only change what the shopper SEES on a translated storefront.
  const optionLabel = (name: string) =>
    optionNameLabel(locale, name, product.optionLabels?.options[name]?.name);
  const valueLabel = (name: string, value: string | undefined) =>
    value === undefined ? value : optionValueLabel(locale, value, product.optionLabels?.options[name]?.values[value]);

  const finishAxis = options.find(o => isFinishLike(o.name));
  const selectedFinishName = finishAxis ? selections[finishAxis.name] ?? "" : "";

  // The same design in other sizes = OTHER Shopify products (lib/sizeSiblings).
  // They render as one size row whose pills link across the products, and the
  // product's own single-value size axis ("Table Size: Round - 47"") folds
  // into that row instead of showing a lone pill.
  const sizeSiblings = useMemo(() => {
    const asInput = (p: ConvertedProduct) => ({
      handle: p.handle,
      title: p.matchName ?? p.name,
      category: p.category,
      product: p,
    });
    return findSizeSiblings(asInput(product), allProducts.map(asInput));
  }, [product, allProducts]);
  const ownSizeAxis =
    sizeSiblings.length > 0 ? options.find(o => isSizeLikeOption(o.name) && o.values.length === 1) : undefined;
  const currentSize = sizeSiblings.find(s => s.handle === product.handle);
  // Carry the chosen finish over only when the other size comes in it;
  // otherwise that page opens on its own default variant.
  const siblingTo = (handle: string, sibling: ConvertedProduct) => {
    const carries =
      !!selectedFinishName &&
      sibling.options.some(o => isFinishLike(o.name) && o.values.includes(selectedFinishName));
    return {
      pathname: `/product/${handle}`,
      search: carries ? `?finish=${encodeURIComponent(selectedFinishName)}` : "",
    };
  };
  const sizeRowLabel = ownSizeAxis ? optionLabel(ownSizeAxis.name) : t("pdp.size");
  const sizeRow =
    sizeSiblings.length > 0 && currentSize ? (
      <div key="size-siblings" className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-medium">{sizeRowLabel}{t("pdp.optionColon")}</span>
          <span className="text-muted-foreground">{sizeLabel(currentSize.size, locale)}</span>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={sizeRowLabel}>
          {sizeSiblings.map(s =>
            s.handle === product.handle ? (
              <span
                key={s.handle}
                aria-current="page"
                className="px-4 py-2 rounded-lg border text-sm font-medium border-brand bg-brand text-white"
              >
                {sizeLabel(s.size, locale)}
              </span>
            ) : (
              <Link
                key={s.handle}
                to={siblingTo(s.handle, s.item.product)}
                state={{ keepScroll: true }}
                aria-label={`${sizeRowLabel}: ${sizeLabel(s.size, locale)}`}
                className="px-4 py-2 rounded-lg border text-sm font-medium transition-colors border-border hover:border-muted-foreground"
              >
                {sizeLabel(s.size, locale)}
              </Link>
            )
          )}
        </div>
      </div>
    ) : null;

  // Reset the gallery whenever the RESOLVED finish changes — including when a
  // non-finish click snaps to a different finish (which the old per-click reset
  // missed, leaving a stale "6 / 3" counter and wrong image).
  useEffect(() => {
    setSelectedImage(0);
    setImageErrors(new Set());
  }, [selectedFinishName]);

  // Gallery for the selected finish; the resolved variant's SKU picks the
  // cleanest angle set when filenames are SKU-encoded (Plank & Beam)
  const finishImages = useMemo(() => {
    if (!product) return [];
    const imgs = getVariantImages(product, selectedFinishName || undefined, resolvedVariant?.sku);
    return imgs.length > 0 ? imgs : [product.image];
  }, [product, selectedFinishName, resolvedVariant]);

  // Warm the gallery ahead of the shopper. Each arrow click used to start a
  // cold ~100KB fetch only once the photo was already meant to be on screen,
  // which measured ~1s per click on the live site. Warming uses the SAME
  // src/srcSet/sizes the <img> will request, so the browser reuses the
  // candidate it already has instead of picking a different one.
  useEffect(() => {
    if (finishImages.length < 2) return;
    const warm = (url: string) => {
      if (!url) return;
      const img = new Image();
      img.sizes = MAIN_IMAGE_SIZES;
      const set = cdnSrcSet(url, MAIN_IMAGE_WIDTHS);
      if (set) img.srcset = set;
      img.src = cdnImage(url, 1000);
    };

    const n = finishImages.length;
    const at = (offset: number) => finishImages[(selectedImage + offset + n * 2) % n];

    // Immediate neighbours, so an arrow click never waits on the network.
    warm(at(1));
    warm(at(-1));

    // Then a small window at idle, which covers a thumbnail jump to something
    // nearby. Deliberately a WINDOW and not the whole gallery: some products
    // carry 36 shots, and warming all of them pulled ~3.5MB on a single page
    // view. The window travels with the shopper because this effect re-runs on
    // every selection change, so browsing far still stays warm without paying
    // for photos nobody opens. Skipped entirely on metered or slow links.
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (conn?.saveData || (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType))) return;

    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (h: number) => void;
    });
    if (!ric.requestIdleCallback) return;
    const handle = ric.requestIdleCallback(
      () => [2, 3, 4, -2].forEach(o => warm(at(o))),
      { timeout: 4000 }
    );
    return () => ric.cancelIdleCallback?.(handle);
  }, [finishImages, selectedImage]);

  // Generic same-category fallback ("You May Also Like")
  const relatedProducts = useMemo(() => {
    if (!product || allProducts.length === 0) return [];
    return getRelatedProducts(allProducts, product, 4);
  }, [product, allProducts]);

  // Curated same-style cross-sells (custom.related_products metafield);
  // when present these replace the generic category-based fallback below. The
  // references carry only a main photo, so the in-stock one comes from the
  // catalogue once it has loaded.
  const completeTheRoom = useMemo(
    () =>
      (product?.relatedProducts ?? [])
        .filter(r => r.availableForSale && r.image)
        .map(r => withCardPhoto(r, allProducts)),
    [product, allProducts]
  );

  const handleImageError = (index: number) => {
    setImageErrors(prev => new Set([...prev, index]));
  };

  const getImageSrc = (index: number) => {
    if (!product || finishImages.length === 0) return "";
    if (imageErrors.has(index) && finishImages.length > index + 1) {
      return finishImages[index + 1] || finishImages[0] || product.image;
    }
    return finishImages[index] || finishImages[0] || product.image;
  };

  const canPurchase = !!resolvedVariant && resolvedVariant.availableForSale;
  const codeActive = saleCodeActive();

  // "Blonde / Set of 4": the full selected variant, used for the cart line
  // label and the phone buy bar.
  const selectionLabel = resolvedVariant
    ? resolvedVariant.options
        .filter(o => o.value !== "Default Title")
        .map(o => valueLabel(o.name, o.value))
        .join(" / ")
    : "";

  const handleAddToCart = () => {
    if (product && resolvedVariant && canPurchase) {
      // Label the cart line with the FULL variant (e.g. "Blonde / Set of 4"),
      // not just the finish — otherwise a size/set/config choice is invisible
      // in the cart and two lines look identical. Built from the variant's
      // option values (which is exactly what Shopify's variant title is) so the
      // French line goes through the same label overrides as the selectors
      // instead of showing Shopify's raw "Expresso".
      const variantLabel = selectionLabel;
      const label =
        resolvedVariant.title && resolvedVariant.title !== "Default Title"
          ? variantLabel || resolvedVariant.title
          : selectedFinishName || undefined;
      addToCart(product, quantity, label, resolvedVariant.id);
    }
  };

  const displayPrice = resolvedVariant?.price ?? product.price;
  // Price after the sale code, in whole cents so it never drifts a cent from
  // what the checkout charges on a single item.
  const priceCents = Math.round(displayPrice * 100);
  const codePrice = (priceCents - Math.round((priceCents * SALE_CODE_PERCENT) / 100)) / 100;
  const displayCompareAt = resolvedVariant ? resolvedVariant.compareAtPrice : product.originalPrice;

  const discountPercent = displayCompareAt && displayCompareAt > displayPrice
    ? Math.round((1 - displayPrice / displayCompareAt) * 100)
    : 0;

  const isMattress = product.category === "mattresses";
  // Plywood, engineered wood or melamine pieces (Lane, Hadley, Loar) must not
  // carry the "Solid wood" badge. The FR storefront may translate the material.
  const material = product.specs?.material ?? "";
  const isSolidWood =
    !isMattress &&
    (/solid|massif/i.test(material) || !/plywood|engineered|melamine|contreplaqu|ingénierie|mélamin/i.test(material));
  const size = mainSize(product, selections);

  // The rating under the title: Forgali's own reviews plus the Plank & Beam
  // ones shown in <ProductReviews> (src/lib/reviews.ts).
  const reviewSummary = useMemo(() => displaySummary(product.handle), [product.handle]);

  // The first few Plank & Beam reviews the review section shows (it lists the
  // same file from the top), for the `review` items in the JSON-LD below.
  // middleware.ts puts its own first few in the server HTML's JSON-LD.
  const [schemaReviews, setSchemaReviews] = useState<ProductReview[]>([]);
  useEffect(() => {
    setSchemaReviews([]);
    if (REVIEWS_PAUSED || !syndicatedBreakdown(product.handle)) return;
    let cancelled = false;
    fetch(syndicatedReviewsUrl(product.handle), { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const list = data && Array.isArray(data.reviews) ? data.reviews.filter(isValidReview) : [];
        setSchemaReviews(list.slice(0, SYNDICATED_JSONLD_LIMIT));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [product.handle]);

  // Product JSON-LD for rich results. aggregateRating comes from
  // reviewJsonLd (src/lib/reviews.ts), only when the product has reviews.
  // Shipping and return terms come from merchantPolicy.ts, the same object
  // middleware.ts injects pre-hydration.
  const productJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    image: product.images.length ? product.images.slice(0, 8) : [product.image],
    description: product.description,
    brand: { "@type": "Brand", name: "Forgali" },
    // The resolved variant's SKU — the one whose price is shown below.
    ...(resolvedVariant?.sku ? { sku: resolvedVariant.sku } : {}),
    offers: {
      "@type": "Offer",
      url: `https://www.forgali.com/product/${product.handle}`,
      priceCurrency: "CAD",
      // Match the price the page actually shows for the resolved variant, so
      // structured data can't disagree with the visible price.
      price: displayPrice.toFixed(2),
      availability: product.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      ...OFFER_TERMS_JSONLD,
    },
    ...reviewJsonLd(product.handle, schemaReviews),
  };

  // Meta description, led by the rating when the product has enough reviews
  // (same rule and wording as middleware.ts productHead).
  const baseDescription =
    product.seoDescription ||
    (product.description
      ? product.description.slice(0, 160)
      : t("pdp.seoDescriptionFallback", { name: product.name }));
  const snippetRating = ratingForSnippet(product.handle);
  const seoDescription = snippetRating
    ? leadDescription(t("reviews.metaLead", snippetRating), baseDescription)
    : baseDescription;

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title={product.seoTitle || `${product.name} | Forgali`}
        description={seoDescription}
        path={`/product/${product.handle}`}
        image={product.image}
        type="product"
        jsonLd={productJsonLd}
      />
      <Header />

      {/* Breadcrumb. The subcategory hop is deliberate: the ?subcategory=
          views carry the money keywords ("solid wood dining table canada",
          "fireplace mantel shelf canada") but had no inbound links at all
          except the tab strip on their own parent. This gives each one a
          contextual link from every product that belongs to it. */}
      <div className="max-w-rail mx-auto px-4 py-4">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">{t("pdp.home")}</Link>
          <span>/</span>
          {/* English keeps the slug-derived, CSS-capitalized label; French has
              its own category names (src/i18n/messages.ts). */}
          <Link to={`/category/${product.category}`} className={`hover:text-foreground${locale === "en" ? " capitalize" : ""}`}>
            {categoryName(locale, product.category, product.category.replace("-", " "))}
          </Link>
          {breadcrumbSub && (
            <>
              <span>/</span>
              <Link
                to={`/category/${product.category}?subcategory=${breadcrumbSub.slug}`}
                className="hover:text-foreground"
              >
                {subcategoryName(locale, breadcrumbSub.slug, breadcrumbSub.name)}
              </Link>
            </>
          )}
          {/* The page's own name is left off on phones: the title says it
              again just below, and here it wrapped to three lines. */}
          <span className="hidden md:inline">/</span>
          <span className="hidden md:inline text-foreground">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Section */}
      <div className="max-w-rail mx-auto px-4 pb-16">
        {/* minmax(0,·) keeps the 3:2 tracks rigid — bare fr tracks grow to the
            thumbnail strip's min-content, so the layout jumped when a variant
            switch changed the image count. The gap is tighter on phones so the
            title, rating and price clear the buy bar on the first screen. */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 md:gap-12">

          {/* Image Gallery */}
          <div className="space-y-4 min-w-0">
            {/* Main Image */}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-secondary group">
              <img
                src={cdnImage(getImageSrc(selectedImage), 1000)}
                srcSet={cdnSrcSet(getImageSrc(selectedImage), MAIN_IMAGE_WIDTHS)}
                sizes={MAIN_IMAGE_SIZES}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={() => handleImageError(selectedImage)}
                loading="eager"
              />
              {finishImages.length > 1 && (
                <>
                  <button
                    aria-label={t("pdp.prevImage")}
                    onClick={() => setSelectedImage(i => (i - 1 + finishImages.length) % finishImages.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-foreground" />
                  </button>
                  <button
                    aria-label={t("pdp.nextImage")}
                    onClick={() => setSelectedImage(i => (i + 1) % finishImages.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-foreground" />
                  </button>
                  <span className="absolute bottom-3 right-3 bg-black/50 text-white text-xs font-medium px-2.5 py-1 rounded-full">
                    {selectedImage + 1} / {finishImages.length}
                  </span>
                </>
              )}
            </div>

            {/* Thumbnail Gallery. Not on phones: the arrows and the counter on
                the photo cover it there, and the strip pushed the price off
                the first screen. */}
            {finishImages.length > 1 && (
              <div className="hidden md:flex gap-3 overflow-x-auto pb-2">
                {finishImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    aria-label={t("pdp.viewImage", { index: index + 1, total: finishImages.length })}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? "border-brand" : "border-transparent"
                    }`}
                  >
                    <img
                      src={cdnImage(imageErrors.has(index) ? finishImages[index + 1] || finishImages[0] || product.image : img, 200)}
                      alt={t("pdp.thumbAlt", { name: product.name, finish: selectedFinishName, index: index + 1 })}
                      className="w-full h-full object-cover"
                      onError={() => handleImageError(index)}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6 min-w-0">
            {/* Title */}
            <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
              {product.name}
            </h1>

            {/* Rating summary, only once the product has published reviews */}
            {reviewSummary.count > 0 && (
              <a href="#reviews" className="group flex items-center gap-2.5 flex-wrap w-fit">
                <Stars value={reviewSummary.average} className="w-6 h-6" />
                <span className="text-xl font-bold leading-none">{formatAverage(reviewSummary.average)}</span>
                <span className="text-base text-muted-foreground underline underline-offset-2 group-hover:text-brand-accent">
                  {reviewSummary.count === 1
                    ? t("reviews.countOne")
                    : t("reviews.countMany", { count: reviewSummary.count })}
                </span>
              </a>
            )}

            {/* Price Section (selected variant's real price) */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-3xl font-bold text-brand-accent">
                {money(displayPrice)}
              </span>
              {displayCompareAt && displayCompareAt > displayPrice && (
                <>
                  <span className="text-xl text-muted-foreground line-through">
                    {money(displayCompareAt)}
                  </span>
                  <span className="bg-primary text-primary-foreground text-sm font-semibold px-3 py-1 rounded-full">
                    {t("pdp.percentOff", { percent: discountPercent })}
                  </span>
                </>
              )}
            </div>

            {/* What the sale code brings the price to, while the code runs.
                The top bar promises the extra percent; this is the number. */}
            {codeActive && canPurchase && (
              <p className="-mt-3 text-base font-semibold text-brand-positive">
                {t("pdp.codePrice", {
                  price: money(codePrice),
                  code: saleCode(),
                })}
              </p>
            )}

            {/* Overall size, from the Details tab's numbers. Low ratings often
                say a piece came smaller than expected, so it sits by the price.
                Nothing shows when the product has no size on file. */}
            {size && (
              <p className="text-sm md:text-base text-muted-foreground">
                <span className="font-medium text-foreground">{t("pdp.dimensions")}{t("pdp.optionColon")}</span>{" "}
                {size.kind === "round" ? t("pdp.sizeRound", size) : t("pdp.sizeBox", size)}
              </p>
            )}

            {/* Size row (other sizes are other products) leads when the
                product has no size axis of its own to take its place */}
            {sizeRow && !ownSizeAxis ? sizeRow : null}

            {/* Option Selectors — one per real variant axis */}
            {options.map(option => {
              if (option === ownSizeAxis) return sizeRow;
              const selectedValue = selections[option.name];
              if (isFinishLike(option.name)) {
                return (
                  <div key={option.name} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{optionLabel(option.name)}{t("pdp.optionColon")}</span>
                      <span className="text-muted-foreground">{valueLabel(option.name, selectedValue)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {soldOutLast(option.values, v => valueSoldOut(product.variants, option.name, v)).map(value => {
                        const soldOut = valueSoldOut(product.variants, option.name, value);
                        const label = `${valueLabel(option.name, value)}${soldOut ? `, ${t("pdp.outOfStock")}` : ""}`;
                        return (
                          <button
                            key={value}
                            onClick={() => handleSelect(option.name, value)}
                            aria-label={`${optionLabel(option.name)}: ${label}`}
                            aria-pressed={selectedValue === value}
                            className={`relative w-10 h-10 rounded-full border-2 transition-all ${
                              selectedValue === value
                                ? "border-brand ring-2 ring-brand ring-offset-2"
                                : "border-border hover:border-muted-foreground"
                            }`}
                            style={{ backgroundColor: getFinishColor(value) }}
                            title={label}
                          >
                            {soldOut && <SoldOutCross />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              return (
                <div key={option.name} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{optionLabel(option.name)}{t("pdp.optionColon")}</span>
                    <span className="text-muted-foreground">{valueLabel(option.name, selectedValue)}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {option.values.map(value => {
                      const soldOut =
                        option.values.length > 1 && choiceSoldOut(product.variants, selections, option.name, value);
                      return (
                        <button
                          key={value}
                          onClick={() => handleSelect(option.name, value)}
                          aria-pressed={selectedValue === value}
                          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                            selectedValue === value
                              ? "border-brand bg-brand text-white"
                              : `border-border hover:border-muted-foreground ${soldOut ? "text-muted-foreground" : ""}`
                          } ${soldOut ? "line-through" : ""}`}
                          title={soldOut ? t("pdp.outOfStock") : undefined}
                        >
                          {valueLabel(option.name, value)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* In-warehouse callout: only on the selected finish/option when
                that exact variant is on the fast-delivery list. Other variants
                show nothing here. */}
            {canPurchase && resolvedVariant?.quickShip ? (
              <div
                role="status"
                className="border-l-[5px] border-[hsl(42_90%_58%)] bg-[hsl(156_62%_22%)] px-4 py-3 text-white"
              >
                <p className="leading-snug">
                  <span className="block text-lg font-bold">{t("pdp.quickShipTitle")}</span>
                  <span className="block text-sm font-medium text-white/80">{t("pdp.quickShipNote")}</span>
                </p>
              </div>
            ) : null}

            {/* Quantity & Add to Cart (watched by the phone buy bar) */}
            <div ref={buyRowRef} className="flex items-center gap-4">
              <div className="flex items-center border border-border rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label={t("pdp.decrease")}
                  className="p-3 hover:bg-secondary transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-6 py-3 font-medium" aria-live="polite">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(MAX_QUANTITY, quantity + 1))}
                  aria-label={t("pdp.increase")}
                  className="p-3 hover:bg-secondary transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                disabled={!canPurchase}
                className={`flex-1 py-6 text-lg font-semibold rounded-lg ${
                  canPurchase
                    ? "bg-brand-positive hover:bg-brand-positive-hover text-white"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed backdrop-blur-sm"
                }`}
              >
                {canPurchase ? (
                  t("pdp.addToCart")
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <X className="w-5 h-5" />
                    <span>{resolvedVariant ? t("pdp.outOfStock") : t("pdp.unavailable")}</span>
                  </span>
                )}
              </Button>
            </div>

            {/* Shipping + risk-reversal, right at the decision point — the
                thing furniture shoppers hesitate on. All claims true (returns
                are 30-day but not free, so we don't say "free returns"). The
                delivery window is stated in the Shipping tab below, not
                here. This box is the only trust block: the icon row that
                repeated it (and said "Fast Shipping") is gone. */}
            <div className="space-y-2.5 p-4 bg-brand-positive/10 rounded-lg">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-brand-positive shrink-0" />
                <p className="font-medium text-brand-positive">{t("common.freeShipping")}</p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm text-brand-positive/90 border-t border-brand-positive/15">
                <span className="flex items-center gap-1.5 pt-2">
                  <RotateCcw className="w-4 h-4" /> {t("pdp.returnsLower")}
                </span>
                <span className="flex items-center gap-1.5 pt-2">
                  <Lock className="w-4 h-4" /> {t("pdp.secureCheckoutLower")}
                </span>
                <span className="flex items-center gap-1.5 pt-2">
                  <Shield className="w-4 h-4" /> {t("pdp.warranty5")}
                </span>
                {isSolidWood && (
                  <span className="flex items-center gap-1.5 pt-2">
                    <Check className="w-4 h-4" /> {t("pdp.solidWood")}
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Details / Description / Shipping. This replaced the accordion that used
          to sit in the right rail: it holds the manufacturer's dimension table
          and per-product highlights, which are far too wide to read squeezed
          beside the buy box. */}
      <ProductInfoTabs product={product} quickShip={canPurchase && resolvedVariant?.quickShip === true} />

      {/* Customer reviews + the form to send one (off while REVIEWS_PAUSED) */}
      {!REVIEWS_PAUSED && <ProductReviews handle={product.handle} productName={product.name} />}

      {/* Buying guides — the sizing, finish and care guides behind this piece.
          Also the product pages' only inbound links to /guides (Search
          Console 2026-11-17: the guides rank 13–60 on their queries). */}
      {buyingGuides.length > 0 && (
        <section className="py-10">
          <div className="max-w-rail mx-auto px-4">
            <h2 className="text-xl font-bold mb-3">{t("pdp.buyingGuides")}</h2>
            <ul className="space-y-2">
              {buyingGuides.map((g) => (
                <li key={g.slug}>
                  <Link to={`/guides/${g.slug}`} className="text-brand-accent underline hover:text-foreground">
                    {g.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Complete the Room — curated same-style pieces (bed↔dresser↔
          nightstand, table↔chairs↔console per family) */}
      {completeTheRoom.length > 0 && (
        <section className="py-12">
          <div className="max-w-rail mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2">{t("pdp.completeRoom")}</h2>
            <p className="text-muted-foreground text-sm mb-8">
              {t("pdp.completeRoomLead")}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {completeTheRoom.slice(0, 4).map((ref) => (
                <Link key={ref.handle} to={`/product/${ref.handle}`} className="group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-brand-tint mb-3">
                    <img
                      src={cdnImage(ref.image, 600)}
                      srcSet={cdnSrcSet(ref.image, [300, 450, 600])}
                      sizes={CARD_SIZES}
                      alt={ref.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="font-medium text-sm line-clamp-2 group-hover:text-brand-accent transition-colors">
                    {ref.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-brand-accent font-bold">
                      {ref.fromPrice ? t("from") : ""}{money(ref.price)}
                    </p>
                    {ref.compareAtPrice && (
                      <p className="text-muted-foreground line-through text-sm">
                        {money(ref.compareAtPrice)}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Products (generic category fallback). Waits for the detail
          fetch — rendering it early flashed this section, then swapped it for
          Complete the Room once the metafield arrived. */}
      {detailLoaded && completeTheRoom.length === 0 && relatedProducts.length > 0 && (
        <section className="bg-secondary/30 py-12">
          <div className="max-w-rail mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8">{t("pdp.youMayAlsoLike")}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  key={relatedProduct.id}
                  to={`/product/${relatedProduct.handle}`}
                  className="group"
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-brand-tint mb-3">
                    <img
                      src={cdnImage(cardPhoto(relatedProduct), 600)}
                      srcSet={cdnSrcSet(cardPhoto(relatedProduct), [300, 450, 600])}
                      sizes={CARD_SIZES}
                      alt={relatedProduct.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="font-medium text-sm line-clamp-2 group-hover:text-brand-accent transition-colors">
                    {relatedProduct.name}
                  </h3>
                  <p className="text-brand-accent font-bold mt-1">
                    {relatedProduct.fromPrice ? t("from") : ""}{money(relatedProduct.price)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Phone buy bar (see buyRowRef). Phones only; hidden when the variant
          can't be bought, so it never offers a dead button. Adds the selected
          variant at the chosen quantity, exactly like the main button. */}
      {canPurchase && (
        <div
          aria-hidden={buyRowVisible}
          className={`md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] transition-transform duration-200 ${
            buyRowVisible ? "translate-y-full pointer-events-none" : "translate-y-0"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground truncate">{selectionLabel || product.name}</p>
              <p className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-brand-accent">{money(displayPrice)}</span>
                {displayCompareAt && displayCompareAt > displayPrice && (
                  <span className="text-sm text-muted-foreground line-through">{money(displayCompareAt)}</span>
                )}
              </p>
            </div>
            <Button
              onClick={handleAddToCart}
              tabIndex={buyRowVisible ? -1 : 0}
              className="shrink-0 px-6 py-6 text-base font-semibold rounded-lg bg-brand-positive hover:bg-brand-positive-hover text-white"
            >
              {t("pdp.addToCart")}
            </Button>
          </div>
        </div>
      )}

      <Footer />
      {/* Room under the footer so the phone buy bar never covers its last lines */}
      {canPurchase && <div className="h-24 md:hidden" aria-hidden="true" />}
    </div>
  );
};

export default ProductPage;
