import assert from "node:assert/strict";
import test from "node:test";
import { articleMetadataModifiedAt } from "../lib/editorialIdentity";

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
