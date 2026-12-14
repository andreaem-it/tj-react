"use client";

import { useEffect, useRef } from "react";

const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();
type ClarityClient = typeof import("@microsoft/clarity").default;

export function useClarityConsent(analytics: boolean, marketing: boolean) {
  const client = useRef<ClarityClient | null>(null);
  useEffect(() => {
    if (!projectId) return;
    if (client.current) {
      client.current.consentV2({
        analytics_Storage: analytics ? "granted" : "denied",
        ad_Storage: analytics && marketing ? "granted" : "denied",
      });
      return;
    }
    if (!analytics) return;
    let cancelled = false;
    void import("@microsoft/clarity").then(({ default: clarity }) => {
      if (cancelled) return;
      clarity.init(projectId);
      client.current = clarity;
      clarity.consentV2({
        analytics_Storage: "granted",
        ad_Storage: marketing ? "granted" : "denied",
      });
    }).catch((error) => {
      if (process.env.NODE_ENV === "development") console.error("[Clarity] init failed:", error);
    });
    return () => { cancelled = true; };
  }, [analytics, marketing]);
}
