import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import { TapeLabel } from "@/components/PackingTape";
import { SALE_CODE, saleCopy } from "@/lib/saleCode";
import {
  HERO_DESKTOP as heroDining,
  HERO_MOBILE as heroDiningMobile,
  HERO_MOBILE_MEDIA,
} from "@/lib/heroImage";

export const Hero = () => {
  const { t } = useLocale();
  const copy = saleCopy();
  return (
    <section className="relative w-full h-[600px] md:h-[700px] overflow-hidden">
      <picture>
        <source media={HERO_MOBILE_MEDIA} srcSet={heroDiningMobile} />
        <img
          src={heroDining}
          alt={t("hero.alt")}
          className="w-full h-full object-cover"
          // LCP image: hint the browser to fetch it first. Set via ref because
          // React 18 doesn't recognize the fetchPriority prop.
          ref={(el) => el?.setAttribute("fetchpriority", "high")}
        />
      </picture>
      {/* The nook photo is bright, so the text needs a stronger fade than a
          dark room would: one from the left for the text column and one from
          the bottom for the buttons and the full-width mobile layout. */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      <div className="absolute bottom-16 left-8 right-8 md:left-16 max-w-xl">
        {copy.boxing ? (
          <TapeLabel className="mb-3" />
        ) : (
          <span className="inline-block bg-brand-accent text-white text-xs font-semibold tracking-wider px-3 py-1 rounded mb-2">
            {t(copy.kicker)}
          </span>
        )}
        {/* The page's one H1. The homepage had none at all (every section
            title is an H2), so Google had no main heading to read. */}
        <h1 className="text-white text-3xl md:text-4xl font-bold mb-3">
          {t(copy.title)}
        </h1>
        <p className="text-white/90 text-base md:text-lg mb-6 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]">
          {t(copy.lead, { code: SALE_CODE })}
        </p>
        <div className="flex flex-wrap gap-3">
          {/* Desktop and tablet: the sale leads. Contentsquare (Nov 7 to
              Dec 6, 2026) showed desktop visitors skipping both room buttons
              and clicking the sale link in the nav, so the sale gets the
              accent button here and Dining & Living turns white beside it.
              Phones keep the original two buttons. */}
          <Link
            to="/smart-deals"
            className="hidden md:inline-block bg-brand-accent text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-accent-hover transition-colors"
          >
            {t(copy.sale)}
          </Link>
          <Link
            to="/category/dining"
            className="bg-brand-accent text-white md:bg-white md:text-brand px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-accent-hover md:hover:bg-brand-tint transition-colors"
          >
            {t("hero.ctaDining")}
          </Link>
          <Link
            to="/category/bedroom"
            className="bg-white text-brand px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-tint transition-colors"
          >
            {t("hero.ctaBeds")}
          </Link>
        </div>
      </div>
    </section>
  );
};
