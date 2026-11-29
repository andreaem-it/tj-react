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

export const TECHJOURNAL_SOCIAL_PROFILES = [
  "https://www.facebook.com/techjournal.it",
  "https://www.instagram.com/techjournal.it",
] as const;
