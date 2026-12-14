import type { Device } from "@/lib/compatibility/types";

export type AccessoryVerdict = "compatible" | "partial" | "incompatible" | "unknown";

export interface AccessoryAssessment {
  verdict: AccessoryVerdict;
  title: string;
  explanation: string;
}

type Connector = "30-pin" | "Lightning" | "USB-C";

function iphoneGeneration(slug: string): number | null {
  const generation = slug.toLowerCase().match(/iphone-(\d+)(?:s)?(?:-|$)/)?.[1];
  return generation ? Number(generation) : null;
}

const KNOWN_CASE_COMPATIBILITY_GROUPS = [
  new Set(["iphone-6", "iphone-6s"]),
  new Set(["iphone-7", "iphone-8", "iphone-se-2020", "iphone-se-2022"]),
  new Set(["iphone-12", "iphone-12-pro"]),
];

function connectorFor(device: Device): Connector | null {
  const raw = [device.specs?.connector, device.specs?.connectorType, device.specs?.port]
    .find((value) => typeof value === "string") as string | undefined;
  const value = raw?.toLowerCase().replace(/[‑–—]/g, "-");
  if (value && /30[- ]?pin|dock connector/.test(value)) return "30-pin";
  if (value && /lightning/.test(value)) return "Lightning";
  if (value && /usb[- ]?c/.test(value)) return "USB-C";

  // Fallback per iPhone Apple: Apple ha usato il connettore a 30 pin fino al 4S,
  // Lightning dal 5 al 14 e USB-C dal 15 in poi.
  const slug = device.slug.toLowerCase();
  const generation = iphoneGeneration(slug);
  if (generation !== null) {
    const number = generation;
    if (number <= 4) return "30-pin";
    if (number <= 14) return "Lightning";
    return "USB-C";
  }
  if (/iphone-se/.test(slug)) return "Lightning";
  return null;
}

function dimensionsMm(device: Device): number[] | null {
  const raw = device.specs?.dimensions;
  if (Array.isArray(raw)) {
    const values = raw.map((value) => Number(value));
    return values.length >= 3 && values.slice(0, 3).every(Number.isFinite) ? values.slice(0, 3) : null;
  }
  if (typeof raw !== "string") return null;
  const values = raw.match(/\d+(?:[.,]\d+)?/g)?.map((value) => Number(value.replace(",", ".")));
  if (!values || values.length < 3) return null;
  const unit = /\bcm\b/i.test(raw) ? 10 : /\b(?:in|inch|inches)\b|[”"]/.test(raw) ? 25.4 : 1;
  return values.slice(0, 3).map((value) => value * unit);
}

function sameDimensions(a: number[], b: number[]): boolean {
  return a.every((value, index) => Math.abs(value - b[index]) <= 0.1);
}

export function assessIphoneCover(from: Device, to: Device): AccessoryAssessment {
  if (from.slug === to.slug) {
    return {
      verdict: "compatible",
      title: "Cover compatibile",
      explanation: "La cover è progettata per lo stesso modello. Verifica comunque che la variante (per esempio Pro o Pro Max) corrisponda esattamente.",
    };
  }

  const pair = new Set([from.slug, to.slug]);
  if (KNOWN_CASE_COMPATIBILITY_GROUPS.some((group) => [...pair].every((slug) => group.has(slug)))) {
    return {
      verdict: "compatible",
      title: "Cover generalmente compatibile",
      explanation: "Questi modelli condividono formato e disposizione dei comandi sufficientemente simili per molte cover. Controlla comunque la compatibilità dichiarata dal produttore, soprattutto per la fotocamera.",
    };
  }

  if (from.slug === "iphone-16" && to.slug === "iphone-17") {
    return {
      verdict: "partial",
      title: "La cover potrebbe montare, ma i comandi possono disallinearsi",
      explanation: "Le due scocche sono simili, ma non identiche. Anche se la cover di iPhone 16 riesce a calzare su iPhone 17, i ritagli per tasti e fotocamere potrebbero non corrispondere: non è una compatibilità completa né garantita.",
    };
  }

  // Alcune cover più grandi possono essere infilate su un modello più piccolo,
  // ma il ritaglio fotocamera e i tasti non combaciano: non equivale a una cover
  // compatibile. La direzione qui è cover del modello iniziale -> telefono finale.
  if (from.slug === "iphone-17-pro" && to.slug === "iphone-14-pro") {
    return {
      verdict: "partial",
      title: "Può montare, ma resta spazio attorno alla fotocamera",
      explanation: "La cover di iPhone 17 Pro è più ampia nella zona del plateau fotocamera rispetto a iPhone 14 Pro: può lasciare un ritaglio scoperto e non offrire protezione o allineamento corretti. Verifica anche la posizione dei tasti.",
    };
  }

  const fromDimensions = dimensionsMm(from);
  const toDimensions = dimensionsMm(to);
  if (fromDimensions && toDimensions && !sameDimensions(fromDimensions, toDimensions)) {
    const largestDifference = Math.max(...fromDimensions.map((value, index) => Math.abs(value - toDimensions[index])));
    if (largestDifference <= 3) {
      return {
        verdict: "partial",
        title: "Potrebbe montare, ma la compatibilità non è completa",
        explanation: `Le scocche sono vicine ma non identiche (${fromDimensions.join(" × ")} mm contro ${toDimensions.join(" × ")} mm). La cover può entrare, ma tasti, bordi e apertura della fotocamera potrebbero non combaciare: non considerarla una compatibilità garantita.`,
      };
    }
    return {
      verdict: "incompatible",
      title: "Cover non compatibile",
      explanation: `Le dimensioni della scocca sono troppo diverse (${fromDimensions.join(" × ")} mm contro ${toDimensions.join(" × ")} mm) perché la cover sia considerata adatta.`,
    };
  }

  const fromGeneration = iphoneGeneration(from.slug);
  const toGeneration = iphoneGeneration(to.slug);
  if (fromGeneration !== null && toGeneration !== null && fromGeneration !== toGeneration) {
    return {
      verdict: "unknown",
      title: "Possibile compatibilità parziale: servono misure e ritagli",
      explanation: "Il catalogo non ha dimensioni e posizione di tasti e fotocamere sufficienti per stabilire se la cover si monta. Anche se entra, può lasciare aperture scoperte o comandi disallineati.",
    };
  }

  return {
    verdict: "unknown",
    title: "Compatibilità della cover da verificare",
    explanation: "Nel catalogo mancano misure e dettagli sufficienti su tasti e fotocamere. Cerca sulla confezione il modello esatto: dimensioni simili da sole non garantiscono che la cover calzi.",
  };
}

export function assessIphoneCable(from: Device, to: Device): AccessoryAssessment {
  const fromConnector = connectorFor(from);
  const toConnector = connectorFor(to);
  if (!fromConnector || !toConnector) {
    return {
      verdict: "unknown",
      title: "Connettore del cavo da verificare",
      explanation: "Il catalogo non indica con certezza la porta di uno dei due iPhone. Controlla il connettore fisico prima di acquistare il cavo.",
    };
  }
  if (fromConnector === toConnector) {
    return {
      verdict: "compatible",
      title: `Cavo ${toConnector} compatibile`,
      explanation: `Entrambi gli iPhone usano una porta ${toConnector}. La compatibilità si riferisce all’estremità che entra nel telefono; caricatore, altra estremità e velocità di trasferimento possono variare.`,
    };
  }
  return {
    verdict: "incompatible",
    title: "Cavo non compatibile direttamente",
    explanation: `${from.name} usa ${fromConnector}, mentre ${to.name} usa ${toConnector}. Serve un cavo con il connettore corretto o un adattatore adatto; un cavo per uno non entra direttamente nell’altro.`,
  };
}
