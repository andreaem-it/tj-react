import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../next.config";

const expectedRules = [
  {
    source: "/apple/:category/:path+",
    destination: "/:category/:path+",
  },
  {
    source: "/applicazioni/:category/:path+",
    destination: "/:category/:path+",
  },
  {
    source: "/games/:category/:path+",
    destination: "/:category/:path+",
  },
  {
    source: "/applicazioni/:category/:path+/amp",
    destination: "/:category/:path+",
  },
  {
    source: "/:category/:slug/feed",
    destination: "/:category/:slug",
  },
] as const;

test("i permalink WordPress storici hanno redirect permanenti", async () => {
  const redirects = (await nextConfig.redirects?.()) ?? [];

  for (const expected of expectedRules) {
    const redirect = redirects.find((entry) => entry.source === expected.source);

    assert.ok(redirect, `redirect mancante per ${expected.source}`);
    assert.equal(redirect.destination, expected.destination);
    assert.equal(redirect.permanent, true);
  }
});

test("i redirect legacy non sostituiscono la query string in destinazione", async () => {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const legacyRules = redirects.filter((entry) =>
    expectedRules.some((expected) => expected.source === entry.source),
  );

  assert.equal(legacyRules.length, expectedRules.length);
  for (const redirect of legacyRules) {
    assert.equal(redirect.destination.includes("?"), false);
  }
});
