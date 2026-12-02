import { Star } from "lucide-react";

// Christmas 2026 decorations, all CSS or icons (styles in src/index.css).
// Delete this file and its uses to take them down.

// String lights along the top edge of a dark `relative` band.
export const HolidayLights = () => <div className="holiday-lights" aria-hidden="true" />;

// Pine garland with berries along the top edge of a `relative` photo section
// (the homepage hero).
export const HolidayGarland = () => <div className="holiday-garland" aria-hidden="true" />;

// White snow-drift edge along the bottom of a dark `relative` band.
export const SnowDrift = () => <div className="snow-drift" aria-hidden="true" />;

// Line, star, line. `onDark` uses gold for evergreen bands; the default is
// cranberry for white sections.
export const HolidayDivider = ({ onDark = false, className = "" }: { onDark?: boolean; className?: string }) => (
  <div
    className={`flex items-center justify-center gap-3 ${onDark ? "text-brand-accent-light" : "text-brand-accent"} ${className}`}
    aria-hidden="true"
  >
    <span className="h-px w-12 bg-current opacity-60" />
    <Star className="w-4 h-4 fill-current" />
    <span className="h-px w-12 bg-current opacity-60" />
  </div>
);
