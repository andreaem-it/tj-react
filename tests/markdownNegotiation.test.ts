import assert from "node:assert/strict";
import test from "node:test";
import { acceptsMarkdown, isLikelyArticlePath } from "../lib/markdownNegotiation";

test("recognizes explicit Markdown content negotiation", () => {
  assert.equal(acceptsMarkdown("text/markdown"), true);
  assert.equal(acceptsMarkdown("text/html, text/markdown;q=0.8"), true);
  assert.equal(acceptsMarkdown("application/markdown"), true);
  assert.equal(acceptsMarkdown("text/markdown;q=0"), false);
  assert.equal(acceptsMarkdown("text/markdown;q=0.0000"), false);
  assert.equal(acceptsMarkdown("text/markdown;q=invalid"), false);
  assert.equal(acceptsMarkdown("text/html, */*"), false);
  assert.equal(acceptsMarkdown(null), false);
});

test("identifies public article routes without rewriting reserved sections", () => {
  assert.equal(isLikelyArticlePath("/apple/un-nuovo-iphone"), true);
  assert.equal(isLikelyArticlePath("/ia/nuovo-modello-ai"), true);
  assert.equal(isLikelyArticlePath("/autore/andrea-emili"), false);
  assert.equal(isLikelyArticlePath("/topic/apple"), false);
  assert.equal(isLikelyArticlePath("/compatibility/device"), false);
  assert.equal(isLikelyArticlePath("/apple"), false);
});
