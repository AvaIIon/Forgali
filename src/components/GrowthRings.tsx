// The growth rings of a tree trunk, drawn as fine lines: a tree adds one ring
// a year, so the outermost, brightest ring is the new year. Used by the New
// Year look (SaleTheme.tsx). Decoration only; colour comes from `currentColor`.

const CENTER = 300;
const POINTS = 28;

// One slightly uneven closed ring. Neighbouring rings share nearly the same
// wobble, the way real ones do.
const ringPath = (radius: number, index: number): string => {
  const at = (step: number) => {
    const angle = (step / POINTS) * Math.PI * 2;
    const r =
      radius *
      (1 +
        0.035 * Math.sin(angle + 0.6) +
        0.022 * Math.sin(2 * angle + 1.9 + index * 0.06) +
        0.008 * Math.sin(5 * angle + index * 0.4));
    return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)];
  };
  const middle = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const point = (p: number[]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let path = `M${point(middle(at(POINTS - 1), at(0)))}`;
  for (let step = 0; step < POINTS; step++) path += `Q${point(at(step))} ${point(middle(at(step), at(step + 1)))}`;
  return `${path}Z`;
};

// Wide and narrow years, out to about 275 of the 300 available.
const RADII = (() => {
  const radii: number[] = [];
  let radius = 9;
  for (let i = 0; radius < 262; i++) {
    radii.push(radius);
    radius += 15 + 5 * Math.sin(i * 1.7) + 3 * Math.sin(i * 0.6 + 1);
  }
  return radii;
})();

export const GrowthRings = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 600 600"
    fill="none"
    stroke="currentColor"
    aria-hidden="true"
    className={`growth-rings pointer-events-none absolute ${className}`}
  >
    {RADII.map((radius, i) => {
      const newest = i === RADII.length - 1;
      return (
        <path
          key={i}
          d={ringPath(newest ? 272 : radius, i)}
          vectorEffect="non-scaling-stroke"
          className={newest ? "growth-ring-new" : undefined}
        />
      );
    })}
  </svg>
);
