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

// Initialize Google Analytics 4 lazily after first paint so GTM doesn't block LCP/TBT
const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
if (GA_MEASUREMENT_ID) {
  const initGA = () => {
    ReactGA.initialize(GA_MEASUREMENT_ID);
  };
  if ("requestIdleCallback" in window) {
    (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback(initGA, { timeout: 2500 });
  } else {
    setTimeout(initGA, 1500);
  }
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
