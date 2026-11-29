import assert from "node:assert/strict";
import test from "node:test";
import { renderSitemapIndexXml, renderSitemapXml } from "../lib/sitemapXml";

test("sitemaps omit lastmod when the content modification time is unknown", () => {
  const xml = renderSitemapXml(
    [{ url: "https://www.techjournal.it/chi-siamo", changeFrequency: "monthly", priority: 0.4 }],
    new Date("2026-11-29T12:00:00Z"),
  );

  assert.match(xml, /<loc>https:\/\/www\.techjournal\.it\/chi-siamo<\/loc>/);
  assert.doesNotMatch(xml, /<lastmod>/);
});

test("sitemaps preserve a measured article modification time", () => {
  const xml = renderSitemapXml(
    [{
      url: "https://www.techjournal.it/iphone/articolo",
      lastModified: new Date("2026-11-28T10:30:00Z"),
      changeFrequency: "weekly",
      priority: 0.7,
    }],
    new Date("2026-11-29T12:00:00Z"),
  );

  assert.match(xml, /<lastmod>2026-11-28T10:30:00\.000Z<\/lastmod>/);
});

test("sitemap index omits timestamps that would describe generation, not modification", () => {
  const xml = renderSitemapIndexXml(
    [{ url: "https://www.techjournal.it/sitemap-articles.xml" }],
    new Date("2026-11-29T12:00:00Z"),
  );

  assert.match(xml, /<loc>https:\/\/www\.techjournal\.it\/sitemap-articles\.xml<\/loc>/);
  assert.doesNotMatch(xml, /<lastmod>/);
});
