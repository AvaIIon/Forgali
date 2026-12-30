/** The X over a sold-out colour dot. The white edge keeps it readable on dark and light colours. */
export const SoldOutCross = () => (
  <svg viewBox="0 0 40 40" fill="none" strokeLinecap="round" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
    <path d="M9 9 31 31M31 9 9 31" stroke="#fff" strokeWidth="6" />
    <path d="M9 9 31 31M31 9 9 31" stroke="#1f2937" strokeWidth="2.75" />
  </svg>
);
