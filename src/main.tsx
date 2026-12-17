import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { captureAdClick } from "@/lib/adClick";
import { initPinterestTag } from "@/lib/pinterest";
import { captureSsrBody } from "@/lib/ssrSnapshot";
import { localeFromPathname } from "@/i18n/locale";
import { registerFrenchEditorial } from "@/i18n/editorial";

// Before anything renders: an ad click lands with ?gclid= / ?epik= on this very load.
captureAdClick();
initPinterestTag();

// Keep the server-rendered body before React replaces it (see ssrSnapshot.ts).
captureSsrBody();

const mount = () => createRoot(document.getElementById("root")!).render(<App />);

// French pages need the French editorial copy before the first render. It is a
// separate chunk so English visitors never download it; if the chunk fails to
// load, the page still renders with the English copy.
if (localeFromPathname(window.location.pathname) === "fr") {
  import("@/i18n/editorial.fr")
    .then(({ FRENCH_EDITORIAL }) => registerFrenchEditorial(FRENCH_EDITORIAL))
    .catch(() => undefined)
    .then(mount);
} else {
  mount();
}
