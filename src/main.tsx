import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import ReactGA from "react-ga4";
import App from "./App";
import "./index.css";
import { Provider } from "react-redux";
import { store } from "./store";
import "./i18n/config"; // Initialize i18n

// Defer Google Analytics 4 until first user interaction (or tab hide) so GTM (gtag.js)
// doesn't consume ~196 KiB and ~180 ms main-thread time during initial page load.
const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
if (GA_MEASUREMENT_ID) {
  let gaInitialized = false;
  const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "scroll", "touchstart"];
  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") initGA();
  };
  const initGA = () => {
    if (gaInitialized) return;
    gaInitialized = true;
    events.forEach((ev) => window.removeEventListener(ev, initGA));
    document.removeEventListener("visibilitychange", onVisibilityChange);
    ReactGA.initialize(GA_MEASUREMENT_ID);
    ReactGA.send({ hitType: "pageview", page: window.location.pathname + window.location.search });
  };
  events.forEach((ev) => window.addEventListener(ev, initGA, { once: true, passive: true }));
  document.addEventListener("visibilitychange", onVisibilityChange);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  </HelmetProvider>
);

// Remove splash screen once React has rendered
requestAnimationFrame(() => {
  const splash = document.getElementById("splash");
  if (splash) splash.remove();
});
