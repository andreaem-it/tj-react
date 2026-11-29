import { SITE_URL } from "@/lib/constants";
import {
  ANDREA_EMILI,
  TECHJOURNAL_ORGANIZATION_ID,
  TECHJOURNAL_SOCIAL_PROFILES,
} from "@/lib/editorialIdentity";

const base = SITE_URL.replace(/\/$/, "");
/** Immagine ≥112px consigliata da Google per Organization in Search; distinta dalla favicon SVG. */
const LOGO_URL = `${base}/techjournal-logo.png`;

/**
 * Schema.org Organization + WebSite (JSON-LD) per SEO.
 * Equivalente a quanto RankMath espone: organizzazione globale e sito con SearchAction per sitelinks search box.
 */
export default function SiteStructuredData() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": TECHJOURNAL_ORGANIZATION_ID,
        name: "TechJournal",
        url: base,
        description:
          "Progetto editoriale indipendente italiano dedicato a tecnologia, Apple, intelligenza artificiale, applicazioni, gaming e smart home.",
        logo: {
          "@type": "ImageObject",
          url: LOGO_URL,
        },
        founder: { "@id": ANDREA_EMILI.id },
        sameAs: TECHJOURNAL_SOCIAL_PROFILES,
        publishingPrinciples: `${base}/politica-editoriale`,
        correctionsPolicy: `${base}/correzioni`,
        ethicsPolicy: `${base}/fonti`,
        contactPoint: {
          "@type": "ContactPoint",
          url: `${base}/contatti`,
          contactType: "editorial and commercial enquiries",
          availableLanguage: ["it"],
        },
      },
      {
        "@type": "Person",
        "@id": ANDREA_EMILI.id,
        name: ANDREA_EMILI.name,
        url: ANDREA_EMILI.url,
        jobTitle: ANDREA_EMILI.jobTitle,
        description: ANDREA_EMILI.bio,
        knowsAbout: ANDREA_EMILI.knowsAbout,
        worksFor: { "@id": TECHJOURNAL_ORGANIZATION_ID },
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: "TechJournal",
        url: base,
        publisher: { "@id": TECHJOURNAL_ORGANIZATION_ID },
        inLanguage: "it-IT",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${base}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Service",
        "@id": `${base}/#editorial-service`,
        name: "TechJournal Editorial Service",
        serviceType: "Technology News Publishing",
        provider: { "@id": TECHJOURNAL_ORGANIZATION_ID },
        areaServed: "IT",
        availableLanguage: ["it-IT"],
        url: base,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
