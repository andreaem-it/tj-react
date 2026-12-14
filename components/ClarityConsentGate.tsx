"use client";

import { useIubenda } from "@mep-agency/next-iubenda";
import { useClarityConsent } from "./useClarityConsent";

export default function ClarityConsentGate() {
  const { userPreferences } = useIubenda();
  const ready = Boolean(userPreferences?.hasBeenLoaded);
  useClarityConsent(
    ready && Boolean(userPreferences?.gdprPurposes?.measurement),
    ready && Boolean(userPreferences?.gdprPurposes?.marketing),
  );
  return null;
}
