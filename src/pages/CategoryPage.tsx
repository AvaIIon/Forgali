import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "@/i18n/router";
import { Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Seo } from "@/components/Seo";
import { CategoryHeader } from "@/components/CategoryHeader";
import { CategoryFilters, SortOption, FilterState } from "@/components/CategoryFilters";
import { CategoryProductCard } from "@/components/CategoryProductCard";
import { SubcategoryTabs } from "@/components/SubcategoryTabs";
import { useShopifyProductsByCategory } from "@/hooks/useShopifyProducts";
import { ConvertedProduct, ProductCategory } from "@/services/shopifyService";
import { productMatchesSubcategory } from "@/lib/subcategories";
import { productHasFinishFamily } from "@/lib/finishFamilies";
import { faqPageJsonLd, getBedSeo } from "@/lib/categorySeo";
import { categoryInfoMap } from "@/lib/categoryInfo";
import { mixBedroom, photoFinish } from "@/lib/bedroomOrder.mjs";
import { useLocale } from "@/i18n/LocaleContext";
import { trackPinterest } from "@/lib/pinterest";

// Category info for headers lives in @/lib/categoryInfo — shared with
// middleware.ts so the edge and the SPA agree on which categories exist.

// In-stock products first, each group mixed on its own. generate-feed.mjs builds
// the crawlable list the same way.
const FINISH_NAMES = ["finish", "color", "wood finish"];
const mixedBedroom = (products: ConvertedProduct[]): ConvertedProduct[] => {
  const mix = (list: ConvertedProduct[]) =>
    mixBedroom(list, p => ({
      title: p.matchName ?? p.name,
      productType: p.productType,
      finish: photoFinish(
        p.image,
        p.variants.map(v => ({
          sku: v.sku,
          image: v.image,
          finish: v.options.find(o => FINISH_NAMES.includes(o.name.toLowerCase()))?.value,
        }))
      ),
    }));
  return [...mix(products.filter(p => p.availableForSale)), ...mix(products.filter(p => !p.availableForSale))];
};

const CategoryPage = () => {
  const { t } = useLocale();
  const { category } = useParams<{ category: string }>();
  const [searchParams] = useSearchParams();
  const subcategory = searchParams.get('subcategory');

  // Filter and sort state
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filters, setFilters] = useState<FilterState>({});

  // Unknown categories must 404, not impersonate Bunk Beds — the old fallback
  // gave every /category/<junk> URL a 200 with a self-canonical, an
  // unbounded indexable duplicate surface. Own-property check because a plain
  // lookup walks the prototype chain: /category/constructor was truthy and
  // rendered an indexable "undefined | Forgali" page.
  const categoryInfo =
    category && Object.prototype.hasOwnProperty.call(categoryInfoMap, category)
      ? categoryInfoMap[category]
      : undefined;
  const validCategory = category as ProductCategory;
  
  // Fetch products from Shopify
  const { products: allCategoryProducts, loading, error } = useShopifyProductsByCategory(validCategory);
  
  // Filter by subcategory using tag matching. The Finish dropdown is built
  // from this list too, so a tab only offers finishes it actually has.
  const subcategoryProducts = useMemo(
    () => subcategory
      ? allCategoryProducts.filter(p => productMatchesSubcategory(p, subcategory))
      : allCategoryProducts,
    [allCategoryProducts, subcategory]
  );

  // A view with no products (say every low loft was unpublished) shows the
  // whole category instead of an empty grid. middleware.ts does the same for
  // direct visits; this covers links clicked inside the site.
  const navigate = useNavigate();
  const emptyView =
    !!subcategory && !loading && !error && allCategoryProducts.length > 0 && subcategoryProducts.length === 0;
  useEffect(() => {
    if (emptyView) navigate(`/category/${category}`, { replace: true });
  }, [emptyView, category, navigate]);

  // Filter by other filters
  const filteredProducts = useMemo(() => {
    let result = subcategoryProducts;

    // Filter by price range
    if (filters.priceRange) {
      result = result.filter(p => {
        switch (filters.priceRange) {
          case 'under-500': return p.price < 500;
          case '500-1000': return p.price >= 500 && p.price < 1000;
          case '1000-2000': return p.price >= 1000 && p.price < 2000;
          case 'over-2000': return p.price >= 2000;
          default: return true;
        }
      });
    }
    
    // Filter by finish family — "Black" also matches Black Wirebrush, Noir…
    if (filters.finish) {
      const family = filters.finish;
      result = result.filter(p =>
        productHasFinishFamily(p.finishes, family) ||
        p.tags.some(t => t.toLowerCase() === filters.finish?.toLowerCase())
      );
    }
    
    // Filter by bed size. "Twin" must not substring-match "Twin XL" —
    // word-boundary check with an XL exclusion.
    if (filters.bedSize) {
      const sizeLower = filters.bedSize.toLowerCase();
      const sizeMatches = (text: string) => {
        if (sizeLower === 'twin') return /\btwin\b(?!\s*xl)/.test(text);
        return text.includes(sizeLower);
      };
      result = result.filter(p =>
        p.tags.some(t => sizeMatches(t.toLowerCase())) ||
        sizeMatches(p.name.toLowerCase())
      );
    }

    return result;
  }, [subcategoryProducts, filters]);

  // Sort products. "Highest Rated" (fabricated ratings) and "Newest" (was
  // just reversed API order, not recency) are gone.
  const products = useMemo(() => {
    const sorted = [...filteredProducts];
    switch (sortBy) {
      case 'price-low':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'featured':
      default:
        // Shop Bedroom shows a range instead of one collection after another.
        if (category === 'bedroom') return mixedBedroom(sorted);
        break;
    }
    // Always push out-of-stock products to the end, preserving the chosen order
    // within the in-stock and out-of-stock groups (Array.sort is stable).
    sorted.sort((a, b) =>
      a.availableForSale === b.availableForSale ? 0 : a.availableForSale ? -1 : 1
    );
    return sorted;
  }, [filteredProducts, sortBy, category]);

  // Pinterest 'viewcategory' — per category/subcategory view, not per filter change.
  useEffect(() => {
    if (!categoryInfo) return;
    trackPinterest("viewcategory", {
      line_items: [{ product_category: subcategory ? `${category}/${subcategory}` : category }],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subcategory]);

  // Unknown category → real 404 content with noindex (after all hooks).
  if (!categoryInfo) {
    return (
      <div className="min-h-screen bg-background">
        <Seo
          title={t("category.notFoundSeoTitle")}
          description={t("category.notFoundSeoDescription")}
          path={`/category/${category ?? ""}`}
          noindex
        />
        <Header />
        <div className="flex flex-col items-center justify-center py-32 gap-4 px-4 text-center">
          <h1 className="text-2xl font-bold">{t("category.notFoundTitle")}</h1>
          <div className="flex gap-4 flex-wrap justify-center">
            <Link to="/category/dining" className="text-brand-accent hover:underline">{t("nav.dining")}</Link>
            <Link to="/category/living" className="text-brand-accent hover:underline">{t("nav.living")}</Link>
            <Link to="/category/bedroom" className="text-brand-accent hover:underline">{t("nav.bedroom")}</Link>
            <Link to="/category/accessories" className="text-brand-accent hover:underline">{t("nav.storage")}</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Rich per-page SEO (targets the exact Search Console queries) with a
  // graceful fall back to the generic category info. Subcategory views get
  // their OWN title/H1/copy + a self-canonical URL so "low loft bed",
  // "mid loft bed", "high loft beds" etc. each rank on their own term.
  const bedSeo = getBedSeo(validCategory, subcategory);
  const seoTitle = bedSeo?.seoTitle ?? `${categoryInfo.title} | Forgali`;
  const seoDescription = bedSeo?.seoDescription ?? categoryInfo.description;
  const headerH1 = bedSeo?.h1 ?? categoryInfo.title;
  const headerLead = bedSeo?.lead ?? categoryInfo.description;
  // Self-canonical ONLY when this subcategory has its own dedicated SEO (rich
  // title/copy). A subcategory view without dedicated SEO is a near-duplicate
  // of the parent (same generic title), so it canonicals to the parent to
  // avoid indexable duplicate pages.
  const seoPath = subcategory && bedSeo
    ? `/category/${validCategory}?subcategory=${subcategory}`
    : `/category/${validCategory}`;

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={seoPath}
        // Emitted only where the Q&A below actually renders. middleware.ts
        // builds this from the same helper, so the injected and hydrated
        // schema are identical.
        jsonLd={bedSeo?.faqs?.length ? faqPageJsonLd(bedSeo.faqs) : undefined}
      />
      <Header />
      <CategoryHeader title={headerH1} description={headerLead} />
      <SubcategoryTabs products={allCategoryProducts} />
      <CategoryFilters
        filters={filters}
        onFilterChange={setFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
        products={subcategoryProducts}
        category={validCategory}
      />
      
      <section className="pt-5 pb-8 md:py-8 px-4">
        <div className="max-w-rail mx-auto">
          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-brand" />
              <p className="text-muted-foreground">{t("category.loading")}</p>
            </div>
          )}
          
          {/* Error state */}
          {error && !loading && (
            <div className="text-center py-16">
              <p className="text-red-500 text-lg mb-2">{t("common.loadingError")}</p>
              <p className="text-muted-foreground">{error}</p>
            </div>
          )}
          
          {/* Products grid */}
          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <CategoryProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          
          {/* Empty state */}
          {!loading && !error && products.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">{t("category.empty")}</p>
            </div>
          )}
        </div>
      </section>

      {/* Buying-guide copy below the grid (keeps the product grid above the
          fold while giving the page real, indexable content for its term) */}
      {bedSeo?.intro && (
        <section className="border-t border-border bg-secondary/20 py-12 px-4">
          <div className="max-w-rail mx-auto">
            <h2 className="text-2xl font-bold mb-4 text-brand">
              {t("category.about", { name: headerH1 })}
            </h2>
            {bedSeo.intro.split("\n\n").map((para, i) => (
              <p key={i} className="text-muted-foreground leading-relaxed mb-4 last:mb-0">
                {para}
              </p>
            ))}

            {/* Sub-intent sections. The H2s are real queries this page already
                earns impressions for, and the links are the only editorial
                (non-JS-widget) route to the subcategory pages. */}
            {bedSeo.sections?.map((section) => (
              <div key={section.h2} className="mt-8">
                <h2 className="text-xl font-bold mb-3 text-brand">{section.h2}</h2>
                <p className="text-muted-foreground leading-relaxed">{section.body}</p>
                {section.links?.length ? (
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                    {section.links.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        className="text-brand-accent underline hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </p>
                ) : null}
              </div>
            ))}

            {bedSeo.faqs?.length ? (
              <div className="mt-10">
                <h2 className="text-xl font-bold mb-4 text-brand">
                  {t("common.faq")}
                </h2>
                {bedSeo.faqs.map((faq) => (
                  <div key={faq.q} className="mb-5 last:mb-0">
                    <h3 className="font-semibold mb-1">{faq.q}</h3>
                    <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default CategoryPage;
