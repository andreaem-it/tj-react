import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../next.config";

test("gli slug storici di iPhone SE hanno redirect permanenti verso il catalogo", async () => {
  const redirects = (await nextConfig.redirects?.()) ?? [];

  for (const generation of [1, 2, 3]) {
    const source = `/compatibility/device/iphone-se-${generation}-gen`;
    const expectedDestination = `/compatibility/device/iphone-se-${generation}`;
    const redirect = redirects.find((entry) => entry.source === source);

    assert.ok(redirect, `redirect mancante per ${source}`);
    assert.equal(redirect.destination, expectedDestination);
    assert.equal(redirect.permanent, true);
  }
});
