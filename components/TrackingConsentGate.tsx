"use client";

import { useEffect } from "react";
import { useIubenda } from "@mep-agency/next-iubenda";
import { consentMode } from "@/lib/analytics/consent";

export default function TrackingConsentGate() {
  const { userPreferences } = useIubenda();
  const ready = Boolean(userPreferences?.hasBeenLoaded);
  const analytics = ready && Boolean(userPreferences?.gdprPurposes?.measurement);
  const marketing = ready && Boolean(userPreferences?.gdprPurposes?.marketing);

  useEffect(() => {
    const preferences = { analytics, marketing };
    window.__tjIubendaConsent = preferences;
    if (window.__tjGaConfigured) {
      window.gtag?.("consent", "update", consentMode(preferences));
    }
    if (analytics) window.dispatchEvent(new Event("techjournal:ga-needed"));
    const queue = window.adsbygoogle as (unknown[] & { requestNonPersonalizedAds?: number }) | undefined;
    if (queue) queue.requestNonPersonalizedAds = marketing ? 0 : 1;
  }, [analytics, marketing]);

  return null;
}
