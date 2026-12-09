import { createElement, useCallback, useEffect, useRef, useState } from "react";
import { Box, Smartphone, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { trackGa } from "@/lib/ga";
import { isHandheld, loadModelViewer, type RoomViewModel } from "@/lib/roomView";

type ModelViewerElement = HTMLElement & {
  loaded?: boolean;
  canActivateAR?: boolean;
  activateAR?: () => Promise<void>;
};

interface RoomViewProps {
  model: RoomViewModel;
  productName: string;
  productHandle: string;
  /** Finish the shopper has selected (English option value), "" when none. */
  selectedFinish: string;
  /** Finish label as shown to the shopper for the model's finish. */
  modelFinishLabel: string;
}

// model-viewer parks this hash on the URL for a moment when Scene Viewer is
// missing; that history hop is not the shopper pressing Back.
const AR_FALLBACK_HASH = "#model-viewer-no-ar-fallback";

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"]), model-viewer';

// <model-viewer> takes keyboard input (arrow keys) on an element inside its
// shadow root, so focus that one.
const focusItem = (el: HTMLElement) => {
  const inner =
    el.tagName === "MODEL-VIEWER" ? el.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]') : null;
  (inner ?? el).focus();
};

/**
 * Button for the product gallery plus the viewer it opens: a 3D model the
 * shopper can turn, and on a phone or tablet a button that places it in the
 * room at true size through the device's own AR viewer.
 */
export const RoomView = ({ model, productName, productHandle, selectedFinish, modelFinishLabel }: RoomViewProps) => {
  const { t, locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [canPlace, setCanPlace] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  // True while the history entry pushed on open is still the current one.
  const pushedRef = useRef(false);
  // True once this device has reported it can place the model. If that later
  // turns false (Android without Google's AR service, after a failed try), the
  // shopper gets told the phone cannot do it, not to switch browser.
  const couldPlaceRef = useRef(false);
  // model-viewer remembers a failed load per src URL, so after a model error
  // the next load uses a new ?retry=N URL to actually download it again.
  const modelErrorRef = useRef(false);
  // True when the current press started on the backdrop itself.
  const backdropPressRef = useRef(false);
  const staleCheckedRef = useRef(false);

  const loadViewer = () => {
    setFailed(false);
    setLoaded(false);
    setProgress(0);
    setCanPlace(false);
    couldPlaceRef.current = false;
    loadModelViewer()
      .then(() => setReady(true))
      .catch(() => setFailed(true));
  };

  const openViewer = () => {
    backdropPressRef.current = false;
    if (modelErrorRef.current) {
      modelErrorRef.current = false;
      setAttempt(n => n + 1);
    }
    setOpen(true);
    trackGa("room_view_open", { item_id: productHandle });
    // The phone's Back button should close the viewer, not leave the product.
    window.history.pushState({ ...(window.history.state ?? {}), roomView: true }, "");
    pushedRef.current = true;
    loadViewer();
  };

  const retry = () => {
    modelErrorRef.current = false;
    setAttempt(n => n + 1);
    loadViewer();
  };

  const reset = useCallback(() => {
    setOpen(false);
    setLoaded(false);
    setProgress(0);
    setCanPlace(false);
    setFailed(false);
    triggerRef.current?.focus();
  }, []);

  // Every way of closing (button, backdrop, Escape) goes through here. When
  // our history entry is current, stepping back fires popstate, which resets.
  // The flag is cleared before stepping back, so a second tap while that pop
  // is still on its way closes directly instead of leaving the product page.
  const close = useCallback(() => {
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();
    } else {
      reset();
    }
  }, [reset]);

  // The second click of a double-click on the trigger lands on the backdrop
  // that just opened under the cursor (detail > 1). Also require the press to
  // have started on the backdrop, not in the panel or before the viewer opened.
  const closeFromBackdrop = (e: { detail: number }) => {
    if (e.detail > 1 || !backdropPressRef.current) return;
    close();
  };

  // A reload with the viewer open leaves the entry pushed by openViewer
  // current while the viewer is shut. Step back onto the product's own entry
  // (it has no roomView flag, so this cannot repeat) so Back leaves the page
  // in one step.
  useEffect(() => {
    if (staleCheckedRef.current) return;
    staleCheckedRef.current = true;
    if ((window.history.state as { roomView?: boolean } | null)?.roomView) window.history.back();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPop = () => {
      if (window.location.hash === AR_FALLBACK_HASH) return;
      if ((window.history.state as { roomView?: boolean } | null)?.roomView) return;
      pushedRef.current = false;
      reset();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      // Keep keyboard focus inside the dialog.
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      e.preventDefault();
      // Focus inside model-viewer's shadow root reports the host as active.
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next =
        index === -1
          ? e.shiftKey
            ? items.length - 1
            : 0
          : (index + (e.shiftKey ? -1 : 1) + items.length) % items.length;
      focusItem(items[next]);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, reset]);

  // <model-viewer> reports load progress, whether this device can place the
  // model, and AR session results ("ar-status").
  useEffect(() => {
    if (!open || !ready || failed) return;
    const el = viewerRef.current;
    if (!el) return;
    const sync = () => {
      if (!el.loaded) return;
      setLoaded(true);
      setProgress(1);
      if (el.canActivateAR) couldPlaceRef.current = true;
      setCanPlace(!!el.canActivateAR);
    };
    const onProgress = (e: Event) => {
      const total = (e as CustomEvent<{ totalProgress?: number }>).detail?.totalProgress;
      if (typeof total === "number") setProgress(p => Math.max(p, total));
    };
    const onError = () => {
      modelErrorRef.current = true;
      setFailed(true);
    };
    const onStatus = (e: Event) => {
      const status = (e as CustomEvent<{ status?: string }>).detail?.status;
      if (status === "session-started") trackGa("room_view_ar_start", { item_id: productHandle });
    };
    el.addEventListener("load", sync);
    el.addEventListener("progress", onProgress);
    el.addEventListener("error", onError);
    el.addEventListener("ar-status", onStatus);
    // In case "load" fired before the listener was attached.
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => {
      el.removeEventListener("load", sync);
      el.removeEventListener("progress", onProgress);
      el.removeEventListener("error", onError);
      el.removeEventListener("ar-status", onStatus);
      window.clearInterval(timer);
    };
  }, [open, ready, failed, attempt, productHandle]);

  const place = () => {
    trackGa("room_view_place_click", { item_id: productHandle });
    viewerRef.current?.activateAR?.();
  };

  const otherFinish = !!selectedFinish && selectedFinish.toLowerCase() !== model.finish.toLowerCase();
  const num = (n: number) => n.toLocaleString(locale === "fr" ? "fr-CA" : "en-CA");
  const percent = Math.round(progress * 100);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openViewer}
        data-room-view-button
        className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-sm font-semibold text-foreground shadow-md hover:bg-white transition-colors"
      >
        <Box className="w-4 h-4" aria-hidden="true" />
        {t("pdp.roomView")}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("pdp.roomViewTitle")}
          onPointerDown={e => {
            backdropPressRef.current = e.target === e.currentTarget;
          }}
          onClick={closeFromBackdrop}
        >
          <div
            ref={panelRef}
            className="w-full sm:max-w-3xl bg-white rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden max-h-[100dvh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-foreground leading-tight">{t("pdp.roomViewTitle")}</h2>
                <p className="text-sm text-muted-foreground truncate">{productName}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label={t("pdp.roomViewClose")}
                className="flex-shrink-0 w-9 h-9 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/70 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-secondary h-[46vh] sm:h-[420px]">
              {ready &&
                !failed &&
                createElement(
                  "model-viewer" as string,
                  {
                    key: attempt,
                    ref: viewerRef,
                    src: attempt > 0 ? `${model.src}?retry=${attempt}` : model.src,
                    ...(model.iosSrc ? { "ios-src": model.iosSrc } : {}),
                    alt: productName,
                    ar: "",
                    "ar-modes": "scene-viewer quick-look",
                    "ar-scale": "fixed",
                    "ar-placement": "floor",
                    "camera-controls": "",
                    "camera-orbit": "35deg 70deg auto",
                    "shadow-intensity": "1",
                    "touch-action": "pan-y",
                    "interaction-prompt": "none",
                    loading: "eager",
                    style: { width: "100%", height: "100%", backgroundColor: "transparent" },
                  } as Record<string, unknown>,
                  // An empty ar-button slot hides the element's own floating AR
                  // icon, and an empty progress-bar slot its default bar; the
                  // labelled button and the bar below do those jobs.
                  createElement("span", { slot: "ar-button" }),
                  createElement("span", { slot: "progress-bar" }),
                )}
              {!loaded && !failed && (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 pointer-events-none"
                  role="status"
                >
                  <p className="text-sm text-muted-foreground">{t("pdp.roomViewLoading", { percent })}</p>
                  <div className="w-full max-w-[220px] h-1.5 rounded-full bg-black/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand transition-[width] duration-200"
                      style={{ width: `${Math.max(percent, 4)}%` }}
                    />
                  </div>
                </div>
              )}
              {failed && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                  <p className="text-sm text-muted-foreground" role="alert">{t("pdp.roomViewFailed")}</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="rounded-lg border border-foreground/20 bg-white px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                  >
                    {t("pdp.roomViewRetry")}
                  </button>
                </div>
              )}
            </div>

            <div className="px-5 py-4 space-y-3 overflow-y-auto">
              <p className="text-sm font-semibold text-foreground">
                {t("pdp.roomViewSize", {
                  length: num(model.inches.length),
                  width: num(model.inches.width),
                  height: num(model.inches.height),
                })}
              </p>
              {canPlace ? (
                <>
                  <button
                    type="button"
                    onClick={place}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3.5 text-base font-semibold text-white hover:opacity-90 transition-opacity"
                  >
                    <Box className="w-5 h-5" aria-hidden="true" />
                    {t("pdp.roomViewPlace")}
                  </button>
                  <p className="text-sm text-foreground">{t("pdp.roomViewTip")}</p>
                </>
              ) : (
                loaded && (
                  <p className="flex items-start gap-2.5 rounded-lg bg-secondary px-4 py-3 text-sm text-foreground">
                    <Smartphone className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {t(
                        !isHandheld()
                          ? "pdp.roomViewPhone"
                          : couldPlaceRef.current
                            ? "pdp.roomViewUnsupported"
                            : "pdp.roomViewOpenInBrowser",
                      )}
                    </span>
                  </p>
                )
              )}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t("pdp.roomViewDrag")} {t("pdp.roomViewNote")}
                {otherFinish && <> {t("pdp.roomViewFinish", { finish: modelFinishLabel })}</>}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
