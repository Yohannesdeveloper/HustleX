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

// Defer Microsoft Clarity until first user interaction (or tab hide) in production
// so it has 0 ms impact on FCP, LCP, SI, and TBT.
const CLARITY_PROJECT_ID = "zx8xs1h2rb";
const isLocalHost =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
if (import.meta.env.PROD && !isLocalHost && CLARITY_PROJECT_ID) {
  let clarityInitialized = false;
  const clarityEvents: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "scroll", "touchstart"];
  const onClarityVisibility = () => {
    if (document.visibilityState === "hidden") initClarity();
  };
  const initClarity = () => {
    if (clarityInitialized) return;
    clarityInitialized = true;
    clarityEvents.forEach((ev) => window.removeEventListener(ev, initClarity));
    document.removeEventListener("visibilitychange", onClarityVisibility);

    const w = window as Window & {
      clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    };
    if (!w.clarity) {
      const fn = function (...args: unknown[]) {
        (fn.q = fn.q || []).push(args);
      } as ((...args: unknown[]) => void) & { q?: unknown[] };
      w.clarity = fn;
    }
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
    const firstScript = document.getElementsByTagName("script")[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  };
  clarityEvents.forEach((ev) =>
    window.addEventListener(ev, initClarity, { once: true, passive: true })
  );
  document.addEventListener("visibilitychange", onClarityVisibility);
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
