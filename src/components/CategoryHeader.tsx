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
export const CategoryHeader = ({ title, description }: CategoryHeaderProps) => {
  const { t } = useLocale();
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-brand to-brand-hover pt-16 pb-16 px-4">
      <Snowfall />
      <HolidayLights />
      <div className="relative max-w-4xl mx-auto text-center">
        <span className="inline-flex items-center gap-2 text-brand-accent-light text-xs font-semibold tracking-[0.2em] mb-3">
          <Gift className="w-4 h-4" aria-hidden="true" />
          {t("hero.kicker")}
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{ fontFamily: 'serif' }}>
          {title}
        </h1>
        <HolidayDivider onDark className="mb-4" />
        <p className="text-white/85 text-base md:text-lg max-w-2xl mx-auto">
          {description}
        </p>
      </div>
      <SnowDrift />
    </div>
  );
};
interface CategoryHeaderProps {
  title: string;
  description: string;
}

export const CategoryHeader = ({ title, description }: CategoryHeaderProps) => {
  return (
    <div className="bg-gradient-to-b from-brand-tint to-white py-12 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-brand mb-4" style={{ fontFamily: 'serif' }}>
          {title}
        </h1>
        <p className="text-brand/70 text-base md:text-lg max-w-2xl mx-auto">
          {description}
        </p>
      </div>
    </div>
  );
};
