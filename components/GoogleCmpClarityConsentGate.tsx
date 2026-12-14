"use client";

import { useEffect, useState } from "react";
import { useClarityConsent } from "./useClarityConsent";
import { GOOGLE_CMP_CONSENT_UPDATED_EVENT } from "@/components/GoogleCmpConsentProvider";

/** Collega Clarity al consenso analytics stabilito dalla CMP Google. */
export default function GoogleCmpClarityConsentGate() {
  const [analyticsAllowed, setAnalyticsAllowed] = useState(
    () => typeof window !== "undefined" && Boolean(window.__techjournalGoogleConsent?.analytics),
  );

  useEffect(() => {
    const refresh = () => setAnalyticsAllowed(Boolean(window.__techjournalGoogleConsent?.analytics));
    window.addEventListener(GOOGLE_CMP_CONSENT_UPDATED_EVENT, refresh);
    refresh();
    return () => window.removeEventListener(GOOGLE_CMP_CONSENT_UPDATED_EVENT, refresh);
  }, []);

  useClarityConsent(analyticsAllowed, false);
  return null;
}
