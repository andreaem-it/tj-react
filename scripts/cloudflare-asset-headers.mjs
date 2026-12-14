// Solo file versionati dalla build. HTML, API e service worker restano esclusi.
export const productionHeaders = "/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n";
export const previewHeaders = "/*\n  X-Robots-Tag: noindex, nofollow\n";
