import assert from "node:assert/strict";
import test from "node:test";
import { allowedStatus, consentMode } from "../../lib/analytics/consent";
import { trackEvent } from "../../lib/analytics/client";

test("la sola misurazione non abilita la pubblicità", () => {
  assert.deepEqual(consentMode({ analytics: true, marketing: false }), {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  assert.equal(consentMode({ analytics: false, marketing: true }).analytics_storage, "denied");
});

test("stati CMP assenti o sconosciuti non equivalgono a consenso", () => {
  const values = {
    CONSENT_MODE_PURPOSE_STATUS_GRANTED: 1,
    CONSENT_MODE_PURPOSE_STATUS_NOT_APPLICABLE: 2,
  };
  assert.equal(allowedStatus(undefined), false);
  assert.equal(allowedStatus(undefined, values), false);
  assert.equal(allowedStatus(3, values), false);
  assert.equal(allowedStatus(1, values), true);
  assert.equal(allowedStatus(2, values), true);
});

test("gli eventi non attivano GA prima della ricevuta o dopo una revoca", () => {
  const previous = process.env.NEXT_PUBLIC_CONSENT_PROVIDER;
  const events: unknown[][] = [];
  const consent = { analytics: true, marketing: false, ready: false };
  const target = Object.assign(new EventTarget(), {
    __techjournalGoogleConsent: consent,
    __tjGaConfigured: true,
    gtag: (...args: unknown[]) => events.push(args),
  });
  const original = Object.getOwnPropertyDescriptor(globalThis, "window");
  try {
    process.env.NEXT_PUBLIC_CONSENT_PROVIDER = "google";
    Object.defineProperty(globalThis, "window", { value: target, configurable: true });
    assert.equal(trackEvent("prima"), false);
    consent.ready = true;
    assert.equal(trackEvent("autorizzato"), true);
    consent.analytics = false;
    assert.equal(trackEvent("dopo"), false);
    assert.deepEqual(events, [["event", "autorizzato", {}]]);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_CONSENT_PROVIDER;
    else process.env.NEXT_PUBLIC_CONSENT_PROVIDER = previous;
    if (original) Object.defineProperty(globalThis, "window", original);
    else Reflect.deleteProperty(globalThis, "window");
  }
});
