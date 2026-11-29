import { SITE_URL } from "@/lib/constants";

const BASE = SITE_URL.replace(/\/$/, "");

export const TECHJOURNAL_ORGANIZATION_ID = `${BASE}/#organization`;

export const ANDREA_EMILI = {
  name: "Andrea Emili",
  slug: "andrea-emili",
  url: `${BASE}/autore/andrea-emili`,
  id: `${BASE}/autore/andrea-emili#person`,
  jobTitle: "Fondatore e responsabile editoriale di TechJournal",
  bio: "Fondatore e responsabile editoriale di TechJournal. Scrive e cura contenuti su tecnologia, ecosistema Apple, intelligenza artificiale, applicazioni, gaming e smart home.",
  knowsAbout: [
    "Tecnologia di consumo",
    "Apple",
    "Intelligenza artificiale",
    "Applicazioni",
    "Gaming",
    "Smart home",
  ],
} as const;

/** Data stabile della correzione del credito autore nei contenuti esistenti. */
export const AUTHOR_CREDIT_CORRECTED_AT = "2026-11-29T15:18:13.000Z";

/** Include la correzione del byline nel modified SEO senza sovrascrivere update più recenti. */
export function articleMetadataModifiedAt(modified: string | undefined, published: string): string {
  const correctionTime = Date.parse(AUTHOR_CREDIT_CORRECTED_AT);
  const publishedTime = Date.parse(published);
  const modifiedTime = modified ? Date.parse(modified) : Number.NaN;
  const latestTime = Math.max(
    correctionTime,
    Number.isFinite(publishedTime) ? publishedTime : correctionTime,
    Number.isFinite(modifiedTime) ? modifiedTime : correctionTime,
  );
  return new Date(latestTime).toISOString();
}

export type NormalizedArticleAuthor<T> = Omit<T, "authorName" | "authorSlug" | "modified"> & {
  authorName: string;
  authorSlug?: string;
  modified?: string;
};

export function normalizeArticleAuthor<T extends {
  authorName: string;
  authorSlug?: string;
  date: string;
  modified?: string;
}>(post: T): NormalizedArticleAuthor<T> {
  const rawName = typeof post.authorName === "string" ? post.authorName.trim() : "";
  const name = rawName && rawName.toLowerCase() !== "admin" ? rawName : ANDREA_EMILI.name;
  const authorSlug = name === ANDREA_EMILI.name ? ANDREA_EMILI.slug : post.authorSlug;
  const changed = name !== post.authorName || authorSlug !== post.authorSlug;
  const modified = name === ANDREA_EMILI.name
    ? articleMetadataModifiedAt(post.modified, post.date)
    : post.modified;
  const modificationChanged = modified !== post.modified;
  if (!changed && !modificationChanged) return post;

  return {
    ...post,
    authorName: name,
    authorSlug,
    ...(modified && { modified }),
  };
}

export const TECHJOURNAL_SOCIAL_PROFILES = [
  "https://www.facebook.com/techjournal.it",
  "https://www.instagram.com/techjournal.it",
] as const;
