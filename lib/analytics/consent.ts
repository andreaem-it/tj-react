export type Preferences = { analytics: boolean; marketing: boolean };

declare global {
  interface Window {
    __tjIubendaConsent?: Preferences;
    __tjGaConfigured?: boolean;
  }
}

export function analyticsAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NEXT_PUBLIC_CONSENT_PROVIDER === "google") {
    return Boolean(window.__techjournalGoogleConsent?.ready && window.__techjournalGoogleConsent.analytics);
  }
  if (process.env.NEXT_PUBLIC_IUBENDA_SITE_ID?.trim() && process.env.NEXT_PUBLIC_IUBENDA_COOKIE_POLICY_ID?.trim()) {
    return window.__tjIubendaConsent?.analytics === true;
  }
  return process.env.NODE_ENV === "development";
}

export function consentMode({ analytics, marketing }: Preferences) {
  const ads = marketing ? "granted" : "denied";
  return {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  };
}

export function allowedStatus(status: number | undefined, values?: {
  CONSENT_MODE_PURPOSE_STATUS_GRANTED: number;
  CONSENT_MODE_PURPOSE_STATUS_NOT_APPLICABLE: number;
}): boolean {
  return typeof status === "number" && Boolean(values) && (
    status === values?.CONSENT_MODE_PURPOSE_STATUS_GRANTED ||
    status === values?.CONSENT_MODE_PURPOSE_STATUS_NOT_APPLICABLE
  );
}
