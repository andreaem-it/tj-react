"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { gtagJsUrl } from "@/lib/thirdPartyScriptUrls";
import { analyticsAllowed, consentMode } from "@/lib/analytics/consent";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const useGoogleCmp = process.env.NEXT_PUBLIC_CONSENT_PROVIDER === "google";

export default function GoogleAnalytics() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (!measurementId) return;
    const enable = () => {
      if (!analyticsAllowed()) return;
      if (window.__tjGaConfigured) {
        setShouldLoad(true);
        return;
      }
      // Accoda configurazione ed eventi prima del download differito di gtag.
      // Funding Choices prepara già la coda e gestisce i propri aggiornamenti.
      if (!useGoogleCmp) {
        const target = window as Window & { dataLayer?: unknown[] };
        const layer = (target.dataLayer ??= []);
        window.gtag ??= function () {
          // Google Tag usa l'oggetto arguments come formato dei comandi.
          // eslint-disable-next-line prefer-rest-params
          layer.push(arguments);
        };
        window.gtag("consent", "default", consentMode({ analytics: false, marketing: false }));
        window.gtag("set", "ads_data_redaction", true);
        if (window.__tjIubendaConsent) {
          window.gtag("consent", "update", consentMode(window.__tjIubendaConsent));
        }
      }
      if (!window.gtag) return;
      window.gtag("js", new Date());
      window.gtag("config", measurementId, { anonymize_ip: true });
      window.__tjGaConfigured = true;
      setShouldLoad(true);
    };
    window.addEventListener("techjournal:ga-needed", enable);
    enable();
    return () => window.removeEventListener("techjournal:ga-needed", enable);
  }, []);

  if (!measurementId || !shouldLoad) return null;
  return <Script src={gtagJsUrl(measurementId)} strategy="lazyOnload" fetchPriority="low" />;
}
