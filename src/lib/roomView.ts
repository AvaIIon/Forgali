// "View in your room": 3D models that open in the phone's own AR viewer
// (AR Quick Look on iOS, Scene Viewer on Android) through Google's
// <model-viewer>, which is vendored under /vendor and only fetched when a
// shopper opens the viewer.
//
// Each model is a GLB (plus a ready-made USDZ for iOS, so the phone does not
// have to convert anything) under public/models, generated from the product
// photos and then scaled to the real outside dimensions of the piece, so the
// size in the room is true. Surface colour and grain are an illustration,
// which is why the viewer says so and points at the photos for the exact
// finish.
//
// /models and /vendor are served immutable (vercel.json), so a changed file
// needs a new filename: bump the version suffix.
//
// PREVIEW: the button only renders with ?roomview=1 in the URL until the
// feature is opened to everyone (set ROOM_VIEW_PUBLIC to true).

export interface RoomViewModel {
  /** Site-relative GLB path. */
  src: string;
  /** Site-relative USDZ path for AR Quick Look on iOS. */
  iosSrc?: string;
  /** Finish the model is textured in (English option value). */
  finish: string;
  /** Real outside dimensions in inches, the same numbers the model is scaled to. */
  inches: { length: number; width: number; height: number };
}

export const ROOM_VIEW_PUBLIC = false;

const MODEL_VIEWER_SRC = "/vendor/model-viewer-4.0.0.min.js";

const MODELS: Record<string, RoomViewModel> = {
  "verso-dining-table-72": {
    src: "/models/verso-dining-table-72-pecan.v6.glb",
    iosSrc: "/models/verso-dining-table-72-pecan.v6.usdz",
    finish: "Pecan",
    inches: { length: 72, width: 35.75, height: 30 },
  },
};

export const roomViewFor = (handle: string, search: URLSearchParams): RoomViewModel | undefined => {
  if (!ROOM_VIEW_PUBLIC && search.get("roomview") !== "1") return undefined;
  return MODELS[handle];
};

/** Phone or tablet, including iPadOS, which reports itself as a Mac. */
export const isHandheld = (): boolean => {
  if (typeof navigator === "undefined") return false;
  return (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
};

let loading: Promise<void> | undefined;

/** Loads the <model-viewer> custom element once. */
export const loadModelViewer = (): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.customElements?.get("model-viewer")) return Promise.resolve();
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = MODEL_VIEWER_SRC;
      script.onload = () => resolve();
      script.onerror = () => {
        loading = undefined;
        script.remove();
        reject(new Error("model-viewer failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
};
