import assert from "node:assert/strict";
import { test } from "node:test";
import { archiveGroups, archiveHref } from "../lib/archiveNavigation";
import { comparisonLinks, guides } from "../lib/comparisonGuides";

test("indice completo anche per blocchi parziali", () => {
  for (const n of [1, 10, 11, 156, 157]) {
    const pages = archiveGroups(n).flat();
    assert.deepEqual(pages, Array.from({length:n}, (_, i) => i + 1));
    assert.equal(new Set(pages.map(archiveHref)).size, n);
  }
  assert.equal(archiveHref(1), "/archivio");
  assert.equal(archiveHref(2), "/page/2");
});

test("guide pertinenti senza autoriferimenti", () => {
  assert.equal(comparisonLinks("/confronta-iphone").length, 5);
  assert.equal(comparisonLinks("/tech/test", "Nuovo iPhone 15 Pro")[0].path, "/guide/iphone-15-pro-vs-iphone-18-pro-guida-aggiornamento");
  assert.deepEqual(comparisonLinks("/tech/test", "Nuovo iPad"), []);
  for (const g of guides) {
    assert.ok(!comparisonLinks(g.path, g.title).includes(g));
    assert.ok(g.description.length <= 160);
  }
});
