"use client";

import { trackEvent } from "@/lib/analytics/client";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

export interface AdSenseUnitProps {
  /** Slot ID dell’unità pubblicitaria (da pannello AdSense) */
  adSlot: string;
  /** Formato: auto | rectangle | horizontal | vertical */
  adFormat?: "auto" | "rectangle" | "horizontal" | "vertical";
  /** Layout responsive (consigliato per inline) */
  fullWidthResponsive?: boolean;
  /** Stile del container (es. minHeight per evitare layout shift) */
  style?: React.CSSProperties;
  className?: string;
  /** Se true, inizializza l'ad solo quando entra in viewport. */
  deferUntilVisible?: boolean;
  /** Margine observer viewport (es. "300px") */
  rootMargin?: string;
  /** Posizione editoriale usata nei report GA4 (es. sidebar_left, article_inline). */
  adPosition?: string;
}

const placeholderClassName =
  "rounded border border-dashed border-border bg-surface-overlay flex items-center justify-center text-muted text-xs";
/**
 * Unità pubblicitaria Google AdSense. Richiede che AdSenseScript sia caricato nel layout
 * e che NEXT_PUBLIC_ADSENSE_CLIENT_ID sia impostato. Su localhost mostra solo un placeholder
 * NPA gestito da AdSenseScript + TrackingConsentGate.
 */
export default function AdSenseUnit({
  adSlot,
  adFormat = "auto",
  fullWidthResponsive = true,
  style,
  className = "",
  deferUntilVisible = true,
  rootMargin = "300px",
  adPosition = "unspecified",
}: AdSenseUnitProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const queuedRef = useRef(false);
  const fillStatusRef = useRef<"filled" | "unfilled" | null>(null);
  const viewSentRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isVisible || window.location.hostname === "localhost") return;
    const target = wrapperRef.current;
    if (!target) return;
    if (!deferUntilVisible || !("IntersectionObserver" in window)) {
      const timer = globalThis.setTimeout(() => setIsVisible(true), 0);
      return () => globalThis.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.boundingClientRect.width > 0) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [deferUntilVisible, isVisible, rootMargin]);

  useEffect(() => {
    const element = insRef.current;
    if (!isVisible || !adSlot || !element) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    // Un solo inserimento prima del caricamento. Se Google elabora un altro
    // slot, riprova con attese crescenti, senza interrogare il DOM ogni 300 ms.
    const push = () => {
      if (element.hasAttribute("data-adsbygoogle-status")) return;
      const queue = window.adsbygoogle as (unknown[] & { loaded?: boolean }) | undefined;
      if (queue && (!queuedRef.current || queue.loaded) && element.offsetWidth > 0) {
        try {
          queue.push({});
          queuedRef.current = true;
        } catch {
          // Il layout o lo script possono essere ancora in preparazione.
        }
      }
      if (++attempts < 9 && !element.hasAttribute("data-adsbygoogle-status")) {
        timer = setTimeout(push, Math.min(300 * 2 ** (attempts - 1), 4000));
      }
    };
    push();
    return () => clearTimeout(timer);
  }, [adSlot, isVisible]);

  useEffect(() => {
    if (!isVisible || !insRef.current) return;
    const adElement = insRef.current;
    const eventParams = {
      ad_slot: adSlot,
      ad_format: adFormat,
      ad_position: adPosition,
    };
    let viewTimer: ReturnType<typeof setTimeout> | null = null;
    let inView = false;
    const updateView = () => {
      if (!inView || fillStatusRef.current !== "filled") {
        if (viewTimer) clearTimeout(viewTimer);
        viewTimer = null;
        return;
      }
      if (viewSentRef.current || viewTimer) return;
      viewTimer = setTimeout(() => {
        viewTimer = null;
        viewSentRef.current = true;
        trackEvent("ad_banner_view", eventParams);
        visibilityObserver?.disconnect();
      }, 1000);
    };

    const readFillStatus = () => {
      const status = adElement.getAttribute("data-ad-status");
      if (status !== "filled" && status !== "unfilled") return;
      if (fillStatusRef.current === status) return;
      fillStatusRef.current = status;
      trackEvent(status === "filled" ? "ad_banner_loaded" : "ad_banner_unfilled", eventParams);
      updateView();
    };

    const mutationObserver = new MutationObserver(readFillStatus);
    mutationObserver.observe(adElement, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });
    readFillStatus();

    const visibilityObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.5);
        updateView();
      },
      { threshold: [0, 0.5, 1] },
    );
    visibilityObserver?.observe(adElement);

    return () => {
      mutationObserver.disconnect();
      visibilityObserver?.disconnect();
      if (viewTimer) clearTimeout(viewTimer);
    };
  }, [adFormat, adPosition, adSlot, isVisible]);

  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  if (!clientId?.trim() || !adSlot?.trim()) return null;

  if (!isVisible) {
    return (
      <div
        ref={wrapperRef}
        className={`${placeholderClassName} ${className}`.trim()}
        style={style}
        aria-label="Spazio pubblicitario (visibile in produzione)"
      >
        <span className="text-center px-2">Pubblicità</span>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className={className} style={style}>
      <span className="mb-1 block text-center text-[10px] uppercase tracking-wide text-muted">
        Pubblicità
      </span>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive ? "true" : "false"}
      />
    </div>
  );
}
