import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { BrandStatement } from "@/components/BrandStatement";
import { ProductGrid } from "@/components/ProductGrid";
import { Footer } from "@/components/Footer";
import { FeaturedCategories } from "@/components/FeaturedCategories";
import { SketchToRoom } from "@/components/SketchToRoom";
import { ShopTheLook } from "@/components/ShopTheLook";
import { GuaranteeStrip } from "@/components/GuaranteeStrip";
import { HomeDeals } from "@/components/HomeDeals";
import { EmailCaptureBand } from "@/components/EmailCaptureBand";
import { Seo } from "@/components/Seo";
import { useLocale } from "@/i18n/LocaleContext";

const Index = () => {
  const { t } = useLocale();
  return (
    <div className="min-h-screen bg-background">
      <Seo
        title={t("home.seoTitle")}
        description={t("home.seoDescription")}
        path="/"
      />
      <Header largeLogo />
      <main>
        <Hero />
        <GuaranteeStrip />
        <HomeDeals />
        <FeaturedCategories />
        <SketchToRoom />
        <ShopTheLook />
        {/* Tells the "why solid wood / priced fair" story before the products */}
        <BrandStatement />
        <ProductGrid />
        <EmailCaptureBand />
      </main>
      <Footer />
    </div>
  );
};

export default Index;