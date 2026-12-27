import { Package } from "lucide-react";
import { GrowthRings } from "@/components/GrowthRings";
import { TapeLabel, TapeStrip } from "@/components/PackingTape";
import { useLocale } from "@/i18n/LocaleContext";
import type { MessageKey } from "@/i18n/messages";
import { saleCopy } from "@/lib/saleCode";

// The seasonal dressing for the running sale, picked by saleCopy().theme
// (src/lib/saleCode.ts): packing tape and boxes for Boxing Day, growth rings
// for the New Year. Every piece renders nothing when no theme is on.

// Small icon for the top bar and the SALE badges.
export const SaleIcon = ({ className = "" }: { className?: string }) => {
  const { theme } = saleCopy();
  if (theme === "boxing") return <Package className={className} aria-hidden="true" />;
  if (theme === "newYear") {
    // A cut log: the rings sit off centre, as they do in real wood.
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <circle cx="11.2" cy="12.8" r="5.8" />
        <circle cx="10.6" cy="13.4" r="1.6" />
      </svg>
    );
  }
  return null;
};

// Label above a heading. It names the sale unless `text` says something else.
export const SaleLabel = ({ text, className = "" }: { text?: MessageKey; className?: string }) => {
  const { t } = useLocale();
  const copy = saleCopy();
  if (copy.theme === "boxing") return <TapeLabel text={text} className={className} />;
  if (copy.theme === "newYear") {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border border-brand-accent-light bg-brand px-3 py-1 text-xs font-bold tracking-wider text-brand-accent-light ${className}`}
      >
        <SaleIcon className="h-4 w-4" />
        {t(text ?? copy.kicker)}
      </span>
    );
  }
  return null;
};

// Growth rings at both ends of the New Year top bar, which is `relative
// overflow-hidden`. The bar's own text sits above them.
export const SaleBarArt = () =>
  saleCopy().theme === "newYear" ? (
    <>
      <GrowthRings className="growth-rings-bar growth-rings-bar-left" />
      <GrowthRings className="growth-rings-bar growth-rings-bar-right" />
    </>
  ) : null;

// Art for the dark deals panel (HomeDeals.tsx), which is `relative
// overflow-hidden` from xl up.
export const SalePanelArt = () => {
  const { theme } = saleCopy();
  if (theme === "boxing") return <TapeStrip className="top-6 hidden xl:block" />;
  if (theme === "newYear") return <GrowthRings className="growth-rings-panel hidden xl:block" />;
  return null;
};
