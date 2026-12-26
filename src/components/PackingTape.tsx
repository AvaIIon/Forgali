import { Package } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import type { MessageKey } from "@/i18n/messages";
import { saleCopy } from "@/lib/saleCode";

// Boxing Day / Boxing Week dressing: kraft packing tape with torn ends (the
// `.packing-tape` rule in src/index.css). Both pieces render nothing once the
// sale code ends (saleCopy in src/lib/saleCode.ts).

// A short piece of tape used as a label above a heading. It names the sale
// unless `text` says something else.
export const TapeLabel = ({ text, className = "" }: { text?: MessageKey; className?: string }) => {
  const { t } = useLocale();
  const copy = saleCopy();
  if (!copy.boxing) return null;
  return (
    <span
      className={`packing-tape inline-flex -rotate-2 items-center gap-1.5 px-4 py-1 text-xs font-bold tracking-wider ${className}`}
    >
      <Package className="h-4 w-4" aria-hidden="true" />
      {t(text ?? copy.kicker)}
    </span>
  );
};

// A long strip across a `relative overflow-hidden` panel, printed end to end
// like branded tape. Decoration only, so screen readers skip it.
export const TapeStrip = ({ className = "" }: { className?: string }) => {
  const { t } = useLocale();
  if (!saleCopy().boxing) return null;
  return (
    <div
      className={`packing-tape pointer-events-none absolute -left-4 -right-4 -rotate-3 overflow-hidden whitespace-nowrap py-1.5 text-[11px] font-bold tracking-[0.15em] shadow-md ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className="mr-4 inline-flex items-center gap-1.5">
          <Package className="h-3.5 w-3.5" />
          {t("common.saleTape")}
        </span>
      ))}
    </div>
  );
};
