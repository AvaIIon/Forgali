import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";

// "From first sketch to family dinner": a pencil drawing of the room lies over
// the photo and a drag handle wipes between the two. It opens on the full
// sketch with the handle parked at the right edge for the visitor to pull.
// Styles are the .sk-* rules in index.css.
//
// The room is built around Plank+Beam's own photo of the Contour coffee table
// and side table; the dining area, garden windows and hallway were added from
// the product photos. Both pictures are 1800 x 771 units and phones get the
// left 771 units, so if either picture changes, the pencil notes below must be
// placed again.
const PHONE_MEDIA = "(max-width: 599px)";
const EDGE = 42; // closest the handle's centre gets to either side, in px

export const SketchToRoom = () => {
  const { t } = useLocale();
  const bandRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLButtonElement>(null);
  const [phoneCrop, setPhoneCrop] = useState(() => window.matchMedia(PHONE_MEDIA).matches);

  useEffect(() => {
    const band = bandRef.current;
    const knob = knobRef.current;
    if (!band || !knob) return;

    const small = window.matchMedia(PHONE_MEDIA);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 100; // percent of the width that shows the sketch
    let raf = 0;
    let peekTimer = 0;

    const knobAt = () => {
      const w = band.clientWidth;
      return Math.max(EDGE, Math.min(w - EDGE, (x / 100) * w));
    };
    // Written straight to the DOM: a React render per pointer move would lag.
    const set = (value: number) => {
      x = Math.max(0, Math.min(100, value));
      const w = band.clientWidth;
      const k = knobAt();
      band.style.setProperty("--x", String(x));
      band.style.setProperty("--k", `${k - (x / 100) * w}px`);
      band.toggleAttribute("data-hide-left", k <= 130);
      band.toggleAttribute("data-hide-right", w - k <= 130);
      knob.setAttribute("aria-valuenow", String(Math.round(x)));
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const glide = (to: number, ms: number, then?: () => void) => {
      stop();
      if (still.matches || document.hidden) {
        set(to);
        return then?.();
      }
      const from = x;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - t0) / ms));
        set(from + (to - from) * (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2));
        if (p < 1) raf = requestAnimationFrame(step);
        else {
          raf = 0;
          then?.();
        }
      };
      raf = requestAnimationFrame(step);
    };

    // The first time the picture is properly on screen, the handle pulls in a
    // little and goes back, so it reads as something to drag.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (still.matches) return;
        peekTimer = window.setTimeout(() => glide(84, 800, () => glide(100, 800)), 700);
      },
      { threshold: 0.6 },
    );
    seen.observe(band);
    const used = () => {
      seen.disconnect();
      clearTimeout(peekTimer);
      stop();
      band.setAttribute("data-used", "");
    };

    const at = (e: PointerEvent) => {
      const box = band.getBoundingClientRect();
      return ((e.clientX - box.left) / box.width) * 100;
    };
    let drag: { id: number; startX: number; offset: number; live: boolean } | null = null;
    const grab = (id: number) => {
      used();
      band.setPointerCapture(id);
      band.setAttribute("data-dragging", "");
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (e.button) return;
      const onKnob = Boolean(target.closest(".sk-knob"));
      const handle = (knobAt() / band.clientWidth) * 100;
      drag = {
        id: e.pointerId,
        startX: e.clientX,
        offset: onKnob ? handle - at(e) : 0,
        // A finger on the picture may be starting a page scroll, so it only
        // becomes a drag once it has moved sideways.
        live: onKnob || e.pointerType === "mouse",
      };
      if (!drag.live) return;
      grab(e.pointerId);
      glide(onKnob ? handle : at(e), 180);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.live) {
        if (Math.abs(e.clientX - drag.startX) < 7) return;
        drag.live = true;
        grab(e.pointerId);
      }
      if (e.clientX === drag.startX && raf) return;
      stop();
      set(at(e) + drag.offset);
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.live && e.type === "pointerup") {
        used();
        glide(at(e), 260);
      }
      drag = null;
      band.removeAttribute("data-dragging");
    };
    const onKey = (e: KeyboardEvent) => {
      const step = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, PageDown: -20, PageUp: 20 }[e.key];
      if (step === undefined && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      used();
      if (step !== undefined) set(x + step);
      else glide(e.key === "Home" ? 0 : 100, 300);
    };
    const onBreakpoint = () => setPhoneCrop(small.matches);
    const sized = new ResizeObserver(() => set(x));

    sized.observe(band);
    band.addEventListener("pointerdown", onDown);
    band.addEventListener("pointermove", onMove);
    band.addEventListener("pointerup", onUp);
    band.addEventListener("pointercancel", onUp);
    knob.addEventListener("keydown", onKey);
    small.addEventListener("change", onBreakpoint);
    return () => {
      stop();
      clearTimeout(peekTimer);
      seen.disconnect();
      sized.disconnect();
      band.removeEventListener("pointerdown", onDown);
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("pointerup", onUp);
      band.removeEventListener("pointercancel", onUp);
      knob.removeEventListener("keydown", onKey);
      small.removeEventListener("change", onBreakpoint);
    };
  }, []);

  return (
    <section className="pb-14 md:pt-12">
      <div className="px-4 pb-8 text-center">
        <h2 className="mb-3 text-3xl font-bold md:text-4xl">
          <span className="sk-hand">{t("sketch.line1")}</span> <span className="inline-block">{t("sketch.line2")}</span>
        </h2>
        <p className="sk-lead mx-auto max-w-xl text-muted-foreground">{t("sketch.lead")}</p>
      </div>

      <div ref={bandRef} className="sk-band">
        <picture>
          <source media={PHONE_MEDIA} srcSet="/sketch-room/photo-phone.webp" />
          <img src="/sketch-room/photo.webp" alt={t("sketch.alt")} draggable={false} loading="lazy" />
        </picture>

        <div className="sk-ink" aria-hidden="true">
          <picture>
            <source media={PHONE_MEDIA} srcSet="/sketch-room/sketch-phone.webp" />
            <img src="/sketch-room/sketch.webp" alt="" draggable={false} loading="lazy" />
          </picture>
          <svg
            className="sk-notes"
            viewBox={phoneCrop ? "0 0 771 771" : "0 0 1800 771"}
            preserveAspectRatio="xMinYMid slice"
          >
            <text x="14" y="366" className="sk-clear">{t("sketch.noteChairs")}</text>
            <path d="M74 382c-4 20 4 36 24 50M80 432l19 1-2-19" />
            <text x="14" y="752">{t("sketch.noteTable")}</text>
            <path d="M205 726c14-16 38-28 74-32M264 684l16 10-13 13" />
            <text x="500" y="752">{t("sketch.noteBench")}</text>
            <path d="M540 726c-14-18-40-28-76-26M479 689l-16 11 14 12" />
            <g className="sk-wide">
              <text x="1030" y="752" textAnchor="end">{t("sketch.noteCoffee")}</text>
              <path d="M985 726c14-16 42-28 80-32M1050 684l16 10-13 13" />
            </g>
            <g className="sk-wide sk-side">
              <text x="1285" y="752" textAnchor="end">{t("sketch.noteSide")}</text>
              <path d="M1244 726c22-36 92-60 212-62M1440 654l17 10-13 14" />
              <text x="1398" y="158">
                {t("sketch.noteConsole1")}
                <tspan x="1398" dy="1.15em">{t("sketch.noteConsole2")}</tspan>
              </text>
              <path d="M1486 200c46 34 86 90 106 172M1578 361l14 13 9-18" />
            </g>
          </svg>
        </div>

        <div className="sk-split">
          <span className="sk-tag sk-tag-l">
            <span className="sk-hint">{t("sketch.hint")}</span>
            <span className="sk-name">{t("sketch.tagSketch")}</span>
          </span>
          <span className="sk-tag sk-tag-r">{t("sketch.tagRoom")}</span>
          <button
            ref={knobRef}
            type="button"
            role="slider"
            className="sk-knob"
            aria-label={t("sketch.sliderLabel")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={100}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="sk-cta">
        <Link to="/category/dining">{t("sketch.ctaDining")}</Link>
        <Link to="/category/living">{t("sketch.ctaLiving")}</Link>
      </div>
    </section>
  );
};
