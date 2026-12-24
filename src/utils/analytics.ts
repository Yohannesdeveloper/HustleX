import ReactGA from "react-ga4";

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  try {
    if (!ReactGA.isInitialized) return;
    ReactGA.event(eventName, params);
  } catch {
    // Ignore analytics failures so UX is never disrupted
  }
}
