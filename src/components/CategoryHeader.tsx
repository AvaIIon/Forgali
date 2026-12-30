import type { ReactNode } from "react";

interface CategoryHeaderProps {
  title: string;
  description: string;
  /** Small label above the title, e.g. the Boxing sale tape on /smart-deals. */
  label?: ReactNode;
  /** Less empty space above and below on desktop, so the products start higher. */
  compact?: boolean;
}

// Phones (below md) get a compact version: the band used to stand 294 to
// 334px tall and pushed the first product photo 650 to 690px down the screen
// (Contentsquare, Nov 7 to Dec 6, 2026: 58% of phone visits that landed on a
// category page left from it). Less padding, a smaller one-line title, and
// the lead hidden. The lead stays in the DOM for crawlers.
export const CategoryHeader = ({ title, description, label, compact = false }: CategoryHeaderProps) => {
  return (
    <div className={`bg-gradient-to-b from-brand-tint to-white pt-8 pb-4 px-4 ${compact ? "" : "md:py-12"}`}>
      <div className="max-w-4xl mx-auto text-center">
        {label}
        <h1 className="text-[1.75rem] leading-[2.125rem] md:text-5xl md:leading-none font-bold text-brand mb-0 md:mb-4" style={{ fontFamily: 'serif' }}>
          {title}
        </h1>
        <p className="hidden md:block text-brand/70 text-base md:text-lg max-w-2xl mx-auto">
          {description}
        </p>
      </div>
    </div>
  );
};
