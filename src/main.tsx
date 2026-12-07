import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { captureAdClick } from "@/lib/adClick";
import { initPinterestTag } from "@/lib/pinterest";
import { captureSsrBody } from "@/lib/ssrSnapshot";

// Before anything renders: an ad click lands with ?gclid= / ?epik= on this very load.
captureAdClick();
initPinterestTag();

// Keep the server-rendered body before React replaces it (see ssrSnapshot.ts).
captureSsrBody();

createRoot(document.getElementById("root")!).render(<App />);
