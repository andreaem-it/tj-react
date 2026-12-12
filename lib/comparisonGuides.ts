export const guides = [
  {
    path: "/tech/compatibilita-cover-iphone-17-pro-iphone-18-pro",
    title: "Le cover di iPhone 17 Pro vanno bene su iPhone 18 Pro?",
    description: "Puoi riutilizzare la cover di iPhone 17 Pro su iPhone 18 Pro? Scopri cosa cambia nella vestibilità e cosa controllare prima di acquistare una custodia.",
    match: /\biphone (?:17|18) pro\b/i,
  },
  {
    path: "/guide/iphone-18-pro-vs-iphone-18-pro-max-guida-acquisto",
    title: "iPhone 18 Pro e Pro Max a confronto, quale scegliere?",
    description: "Le differenze tra iPhone 18 Pro e iPhone 18 Pro Max per scegliere il modello più adatto in base a dimensioni, schermo e autonomia.",
    match: /\biphone 18 pro\b/i,
  },
  ...[14, 15, 16].map((model, i) => ({
    path: `/guide/iphone-${model}-pro-vs-iphone-18-pro-${["guida-alla-upgrade", "guida-aggiornamento", "buyers-guide-valga-lupgrade"][i]}`,
    title: `iPhone ${model} Pro vs iPhone 18 Pro, conviene cambiare?`,
    description: `Cosa cambia passando da iPhone ${model} Pro a iPhone 18 Pro dopo ${18 - model} anni? Confronta display, fotocamere e prestazioni prima di decidere se aggiornare.`,
    match: new RegExp(`\\biphone ${model} pro\\b`, "i"),
  })),
  {
    path: "/mac/imac-m4-vs-m6-guida-acquisto-upgrade",
    title: "iMac M4 o M6, quando conviene cambiare?",
    description: "Confronta iMac M4 e iMac M6 per prestazioni, archiviazione e connettività. Quali differenze contano se hai già un M4 o stai comprando un nuovo Mac?",
    match: /\bimac\b/i,
  },
  {
    path: "/smart-home/homepod-mini-vs-homepod-mini-2-tutte-le-differenze",
    title: "HomePod mini e HomePod mini 2, cosa cambia?",
    description: "Le differenze tra le due generazioni di HomePod mini e i motivi per tenere il primo modello o passare al secondo.",
    match: /\bhomepod\b/i,
  },
];

export function comparisonLinks(path: string, title = "") {
  const current = guides.find(g => g.path === path);
  const iphone = path === "/confronta-iphone" || path === "/iphone" || current?.path.includes("iphone");
  return guides.filter(g => {
    if (g.path === path) return false;
    if (iphone) return g.path.includes("iphone");
    if (path === "/guide") return g.path.startsWith("/guide/");
    if (path === "/mac" || path === "/smart-home") return g.path.startsWith(path + "/");
    return g.match.test(title);
  }).slice(0, title && !current ? 2 : 5);
}
