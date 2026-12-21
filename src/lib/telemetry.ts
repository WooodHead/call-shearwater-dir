export const GA4_ID = "G-025P0F44Z6";
export const CLARITY_ID = "wq0p6q42a8";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function isProdHumanBrowser(): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.hostname !== "callshearwater.windseed.app") return false;
  if (navigator.webdriver) return false;
  if (/bot|crawl|spider|headless|lighthouse|playwright|puppeteer/i.test(navigator.userAgent || "")) return false;
  return true;
}

export function trackEvent(eventName: string, meta: Record<string, string | number | boolean> = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (isProdHumanBrowser() && typeof window.gtag === "function") {
      window.gtag("event", eventName, meta);
    }
    if (isProdHumanBrowser()) {
      const payload = JSON.stringify({
        eventName,
        routePath: window.location.pathname,
        locale: document.documentElement.lang || "en",
        meta,
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/metrics", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/metrics", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
      }
    }
  } catch {
    // Non-blocking telemetry
  }
}
