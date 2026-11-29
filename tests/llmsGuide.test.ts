import assert from "node:assert/strict";
import test from "node:test";
import { buildLlmsGuide } from "../lib/llmsGuide";

test("LLM guide points to the working search API and avoids stale discovery routes", () => {
  const guide = buildLlmsGuide();

  assert.match(guide, /\/api\/search\?q=Apple/);
  assert.match(guide, /data di modifica è disponibile quando fornita/);
  assert.doesNotMatch(guide, /\.well-known\/search/);
});
