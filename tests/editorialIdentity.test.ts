import assert from "node:assert/strict";
import test from "node:test";
import { articleMetadataModifiedAt, normalizeArticleAuthor } from "../lib/editorialIdentity";

test("author metadata correction advances the article modified date when source data is older", () => {
  assert.equal(
    articleMetadataModifiedAt(undefined, "2026-11-13T15:45:00.000Z"),
    "2026-11-29T15:18:13.000Z",
  );
});

test("author metadata correction does not move a newer article modification backwards", () => {
  assert.equal(
    articleMetadataModifiedAt("2026-11-30T10:00:00.000Z", "2026-11-13T15:45:00.000Z"),
    "2026-11-30T10:00:00.000Z",
  );
});

test("author metadata date cannot precede a scheduled publication date", () => {
  assert.equal(
    articleMetadataModifiedAt(undefined, "2026-12-01T10:00:00.000Z"),
    "2026-12-01T10:00:00.000Z",
  );
});

test("Admin author credit becomes Andrea Emili with a recrawlable modified date", () => {
  const article = normalizeArticleAuthor({
    title: "Notizia tech",
    authorName: " Admin ",
    authorSlug: "admin",
    date: "2026-11-13T15:45:00.000Z",
  });

  assert.equal(article.authorName, "Andrea Emili");
  assert.equal(article.authorSlug, "andrea-emili");
  assert.equal(article.modified, "2026-11-29T15:18:13.000Z");
});

test("editorial author attribution and original date stay unchanged", () => {
  const article = {
    title: "Notizia tech",
    authorName: "Redazione TechJournal",
    authorSlug: "redazione-techjournal",
    date: "2026-11-13T15:45:00.000Z",
  };

  assert.equal(normalizeArticleAuthor(article), article);
});

test("already corrected author still gets an updated date when source modified equals publication", () => {
  const article = normalizeArticleAuthor({
    title: "Notizia tech",
    authorName: "Andrea Emili",
    authorSlug: "andrea-emili",
    date: "2026-11-13T15:45:00.000Z",
    modified: "2026-11-13T15:45:00.000Z",
  });

  assert.equal(article.modified, "2026-11-29T15:18:13.000Z");
});
