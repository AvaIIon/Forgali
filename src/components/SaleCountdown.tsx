import { useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleContext";
import { SALE_CODE_END, saleCode, saleCopy } from "@/lib/saleCode";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Top-bar pill: "Extra 10% with code BOXING10 ends in 5d 06h 46m 17s", ticking
 * every second. Renders nothing once the code has ended (src/lib/saleCode.ts).
 * Sizes here are mirrored by .fg-pill in middleware.ts.
 */
export const SaleCountdown = () => {
  const { t, isFrench } = useLocale();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const left = SALE_CODE_END - now;
  if (left <= 0) return null;

  // Dark pill on the brass bar; brass pill on the New Year look's dark bar.
  const onDark = saleCopy(now).theme === "newYear";
  const strong = onDark ? "" : "text-brand-accent-light";
  const total = Math.floor(left / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const [d, h, m, s] = isFrench ? ["j", "h", "min", "s"] : ["d", "h", "m", "s"];
  const clock = `${days}${d} ${pad(hours)}${h} ${pad(minutes)}${m}`;

  return (
    <span
      role="timer"
      className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-accent-light px-3 py-1 text-xs max-[359px]:text-[11px] sm:text-sm font-semibold ${
        onDark ? "bg-brand-accent-light text-brand" : "bg-brand text-white"
      }`}
    >
      <span>
        {t("common.saleCodeBefore")} <strong className={`font-extrabold ${strong}`}>{saleCode(now)}</strong>
        {t("common.saleCodeAfter")}
      </span>
      <span className={`tabular-nums font-bold ${strong}`}>
        {clock}
        {/* Seconds are dropped below 375px so the pill fits. */}
        <span className="max-[374px]:hidden">{` ${pad(seconds)}${s}`}</span>
      </span>
    </span>
  );
};
