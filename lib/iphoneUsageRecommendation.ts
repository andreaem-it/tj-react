import type { Device } from "@/lib/compatibility/types";
import { normalizeIphone } from "@/lib/iphoneUpgrade";

export const IPHONE_USAGE_FOCUSES = ["general", "photo", "battery", "work", "gaming"] as const;
export type IphoneUsageFocus = (typeof IPHONE_USAGE_FOCUSES)[number];

export interface IphoneUsageRecommendation {
  title: string;
  description: string;
}

function chipGeneration(device: Device): number | null {
  const match = device.chipset?.match(/\bA(\d+)\b/i);
  return match ? Number(match[1]) : null;
}

export function normalizeUsageFocus(value?: string): IphoneUsageFocus {
  return IPHONE_USAGE_FOCUSES.includes(value as IphoneUsageFocus)
    ? (value as IphoneUsageFocus)
    : "general";
}

export function recommendIphoneForUse(
  from: Device,
  to: Device,
  focus: IphoneUsageFocus,
): IphoneUsageRecommendation {
  const current = normalizeIphone(from);
  const target = normalizeIphone(to);

  if (focus === "photo") {
    const currentCameraDetails = [current.cameraMainMP, current.cameraUltraWideMP, current.cameraTelephotoMP].filter((value) => value != null).length;
    const targetCameraDetails = [target.cameraMainMP, target.cameraUltraWideMP, target.cameraTelephotoMP].filter((value) => value != null).length;
    if (currentCameraDetails !== targetCameraDetails) {
      const betterDocumented = targetCameraDetails > currentCameraDetails ? to.name : from.name;
      return {
        title: `Scheda fotocamere più completa: ${betterDocumented}`,
        description: `Nel catalogo sono registrate ${targetCameraDetails} specifiche posteriori per ${to.name} e ${currentCameraDetails} per ${from.name}. La differenza può dipendere anche da dati mancanti e non dimostra da sola quale scatti foto migliori.`,
      };
    }
    if (current.cameraMainMP != null && target.cameraMainMP != null && current.cameraMainMP !== target.cameraMainMP) {
      return {
        title: `Risoluzione della fotocamera principale maggiore: ${target.cameraMainMP > current.cameraMainMP ? to.name : from.name}`,
        description: `${from.name}: ${current.cameraMainMP} MP; ${to.name}: ${target.cameraMainMP} MP sulla fotocamera principale. I megapixel non determinano da soli la qualità fotografica.`,
      };
    }
    return {
      title: "Dati fotografici insufficienti per scegliere",
      description: "Le specifiche presenti non mostrano differenze confrontabili fra le fotocamere. Sensore, stabilizzazione, apertura e prove fotografiche aiuterebbero a dare un consiglio più solido.",
    };
  }

  if (focus === "battery") {
    const currentHours = current.batteryVideoPlaybackHours;
    const targetHours = target.batteryVideoPlaybackHours;
    if (currentHours == null || targetHours == null) {
      return {
        title: "Autonomia non confrontabile con i dati disponibili",
        description: "Manca il dato dichiarato di riproduzione video per almeno uno dei modelli. L’autonomia reale dipende anche da batteria usurata, rete e impostazioni.",
      };
    }
    const winner = targetHours === currentHours ? null : targetHours > currentHours ? to.name : from.name;
    return {
      title: winner ? `Autonomia video dichiarata maggiore: ${winner}` : "Autonomia video dichiarata equivalente",
      description: `${from.name}: ${currentHours} ore; ${to.name}: ${targetHours} ore di riproduzione video dichiarate. È un confronto di laboratorio, non una previsione precisa dell’uso quotidiano.`,
    };
  }

  if (focus === "work") {
    const advantages: string[] = [];
    if (current.ramGB != null && target.ramGB != null && current.ramGB !== target.ramGB) {
      advantages.push(`${target.ramGB > current.ramGB ? to.name : from.name} ha più RAM (${Math.max(current.ramGB, target.ramGB)} GB)`);
    }
    if (current.maxStorageGB != null && target.maxStorageGB != null && current.maxStorageGB !== target.maxStorageGB) {
      advantages.push(`${target.maxStorageGB > current.maxStorageGB ? to.name : from.name} offre più spazio massimo`);
    }
    if (current.appleIntelligence !== target.appleIntelligence && (current.appleIntelligence != null || target.appleIntelligence != null)) {
      advantages.push(`${target.appleIntelligence ? to.name : from.name} supporta Apple Intelligence`);
    }
    return advantages.length > 0
      ? { title: "Per lavoro, ecco le differenze utili", description: `${advantages.join("; ")}. Valuta anche le app e i flussi di lavoro che usi: queste specifiche non misurano da sole la produttività.` }
      : { title: "Nessun vantaggio lavorativo verificabile nei dati", description: "RAM, capacità e supporto ad Apple Intelligence non mostrano differenze sufficienti o mancano nel catalogo. Non posso indicare un vincitore affidabile per il lavoro." };
  }

  if (focus === "gaming") {
    const currentChip = chipGeneration(from);
    const targetChip = chipGeneration(to);
    if (currentChip != null && targetChip != null && currentChip !== targetChip) {
      return {
        title: `Chip più recente: ${targetChip > currentChip ? to.name : from.name}`,
        description: `${from.name} monta ${from.chipset}; ${to.name} monta ${to.chipset}. La generazione suggerisce quale piattaforma è più nuova, ma senza benchmark non permette di stimare gli FPS o le prestazioni nei singoli giochi.`,
      };
    }
    if (from.releaseYear != null && to.releaseYear != null && from.releaseYear !== to.releaseYear) {
      return {
        title: `Piattaforma più recente: ${to.releaseYear > from.releaseYear ? to.name : from.name}`,
        description: `L’anno di uscita aiuta a orientarsi, ma il catalogo non ha benchmark di gioco comparabili per questi modelli.`,
      };
    }
    return {
      title: "Prestazioni di gioco non confrontabili",
      description: "Mancano benchmark omogenei nei dati del comparatore. Per giocare contano anche dissipazione, frequenza del display e ottimizzazione del singolo titolo.",
    };
  }

  return {
    title: "Valutazione generale",
    description: "Per l’uso quotidiano, considera insieme autonomia, fotocamera, schermo e prezzo. Il verdetto qui sopra sintetizza il salto complessivo e i compromessi rilevati.",
  };
}
