import assert from "node:assert/strict";
import test from "node:test";
import { htmlToMarkdown } from "../lib/markdown";
import { articleToMarkdown } from "../lib/articleMarkdown";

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

test("includes modification date and verified external sources in article Markdown", () => {
  const markdown = articleToMarkdown({
    title: "Apple annuncia una funzione",
    canonicalUrl: "https://www.techjournal.it/apple/apple-annuncia-una-funzione",
    authorName: "Andrea Emili",
    date: "2026-11-20T09:00:00Z",
    modified: "2026-11-21T10:00:00Z",
    categoryName: "Apple",
    excerpt: "La novità arriverà con il prossimo aggiornamento.",
    content: '<p>Lo riferisce <a href="https://www.apple.com/newsroom/example">Apple</a>.</p><p><a href="/apple">Altre notizie</a> e <a href="https://www.amazon.it/dp/example">prodotto</a>.</p>',
  });

  assert.match(markdown, /- Modificato: 2026-11-21T10:00:00\.000Z/);
  assert.match(markdown, /## Fonti\n\n- \[Apple\]\(https:\/\/www\.apple\.com\/newsroom\/example\)/);
  assert.doesNotMatch(markdown, /## Fonti[\s\S]*amazon\.it/);
});

test("omits the sources section when an article has no editorial external links", () => {
  const markdown = articleToMarkdown({
    title: "Una guida utile",
    canonicalUrl: "https://www.techjournal.it/guide/una-guida-utile",
    authorName: "Andrea Emili",
    date: "2026-11-20T09:00:00Z",
    categoryName: "Guide",
    content: "<p>Un consiglio pratico.</p>",
  });

  assert.doesNotMatch(markdown, /## Fonti/);
});
