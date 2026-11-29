import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../next.config";

const expectedRules = [
  {
    source: "/apple/:category/:path((?!reader$).+)",
    destination: "/:category/:path+",
  },
  {
    source: "/applicazioni/:category/:path((?!reader$).+)",
    destination: "/:category/:path+",
  },
  {
    source: "/games/:category/:path((?!reader$).+)",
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

test("i redirect legacy non intercettano la vista reader canonica", async () => {
  // Next include il parser usato dal runtime ma non fornisce i tipi del modulo.
  // @ts-expect-error Modulo interno Next privo di dichiarazioni TypeScript.
  const { pathToRegexp } = await import("next/dist/compiled/path-to-regexp");
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const legacyRules = redirects.filter((entry) =>
    ["/apple/", "/applicazioni/", "/games/"].some((prefix) =>
      entry.source.startsWith(prefix) && entry.source.includes(":path("),
    ),
  );

  for (const redirect of legacyRules) {
    const matcher = pathToRegexp(redirect.source, []);
    const section = redirect.source.split("/")[1];

    assert.equal(matcher.test(`/${section}/articolo-reader/reader`), false);
    assert.equal(matcher.test(`/${section}/vecchia-categoria/vecchio-articolo`), true);
    assert.equal(matcher.test(`/${section}/vecchia-categoria/sottocategoria/vecchio-articolo`), true);
  }
});
