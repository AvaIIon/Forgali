import { Gift } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { Snowfall } from "@/components/Snowfall";
import { HolidayDivider, HolidayLights, SnowDrift } from "@/components/HolidayLights";

interface CategoryHeaderProps {
  title: string;
  description: string;
}

// Christmas 2026: evergreen banner with string lights, snowfall, a gold
// kicker and a snow-drift edge. The regular header was a light band:
// "bg-gradient-to-b from-brand-tint to-white py-12 px-4" with a text-brand
// h1 and a text-brand/70 lead, and nothing else inside.
//
// Phones (below md) get a compact version: the banner used to stand 294 to
// 334px tall and pushed the first product photo 650 to 690px down the screen
// (Contentsquare, Nov 7 to Dec 6, 2026: 58% of phone visits that landed on a
// category page left from it). Less padding, a smaller one-line title, and
// the divider and lead hidden, so it is about 136px. The lead stays in the
// DOM for crawlers. Keep the phone sizing when the Christmas dressing comes
// off: the regular band had the same py-12 problem.
export const CategoryHeader = ({ title, description }: CategoryHeaderProps) => {
  const { t } = useLocale();
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-brand to-brand-hover pt-11 pb-[34px] md:pt-16 md:pb-16 px-4">
      <Snowfall />
      <HolidayLights />
      <div className="relative max-w-4xl mx-auto text-center">
        <span className="inline-flex items-center gap-2 text-brand-accent-light text-xs font-semibold tracking-[0.2em] mb-1.5 md:mb-3">
          <Gift className="w-4 h-4" aria-hidden="true" />
          {t("hero.kicker")}
        </span>
        <h1 className="text-[1.75rem] leading-[2.125rem] md:text-5xl md:leading-none font-bold text-white mb-0 md:mb-4" style={{ fontFamily: 'serif' }}>
          {title}
        </h1>
        <HolidayDivider onDark className="hidden md:flex mb-4" />
        <p className="hidden md:block text-white/85 text-base md:text-lg max-w-2xl mx-auto">
          {description}
        </p>
      </div>
      <SnowDrift />
    </div>
  );
};
