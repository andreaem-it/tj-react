import assert from "node:assert/strict";
import test from "node:test";
import { htmlToMarkdown } from "../lib/markdown";

test("decodes decimal and hexadecimal HTML entities", () => {
  assert.equal(
    htmlToMarkdown("L&#x27;AI costa &#8364;10"),
    "L'AI costa €10",
  );
});

test("keeps adjacent content cards as separate Markdown blocks", () => {
  const html = "<article><a href=\"/uno\">Uno</a></article><article><a href=\"/due\">Due</a></article>";
  assert.equal(htmlToMarkdown(html), "[Uno](/uno)\n\n[Due](/due)");
});
