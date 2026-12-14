import { analyticsAllowed } from "./consent";

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(name: string, params: AnalyticsParams = {}): boolean {
  if (!analyticsAllowed()) return false;
  if (!window.__tjGaConfigured) {
    window.dispatchEvent(new Event("techjournal:ga-needed"));
  }
  if (!window.gtag || !window.__tjGaConfigured) return false;
  window.gtag("event", name, params);
  return true;
}

