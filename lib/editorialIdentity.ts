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

export const TECHJOURNAL_SOCIAL_PROFILES = [
  "https://www.facebook.com/techjournal.it",
  "https://www.instagram.com/techjournal.it",
] as const;
