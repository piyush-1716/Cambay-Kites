/** Meta Pixel (Facebook/Instagram ads). Off until VITE_META_PIXEL_ID is set. */

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Meta's standard loader. Meta's script also reports page changes inside the app by itself. */
export function initPixel(pixelId: string | undefined) {
  // Admin screens show customer details, so they are never tracked.
  if (!pixelId || window.fbq || window.location.pathname.startsWith("/admin")) return;

  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  fbq("init", pixelId);
  fbq("track", "PageView");
}

type PixelEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

/** `value` is in rupees. `eventId` lets Meta drop a repeat of the same event (e.g. one order). */
export function trackPixel(event: PixelEvent, value: number, productIds: number[], eventId?: string) {
  window.fbq?.(
    "track",
    event,
    { value, currency: "INR", content_type: "product", content_ids: productIds.map(String) },
    ...(eventId ? [{ eventID: eventId }] : []),
  );
}
