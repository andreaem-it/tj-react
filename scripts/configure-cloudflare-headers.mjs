import { writeFileSync } from "node:fs";
import { previewHeaders, productionHeaders } from "./cloudflare-asset-headers.mjs";

const preview = process.env.CLOUDFLARE_PREVIEW === "1";
writeFileSync(".open-next/assets/_headers", preview ? previewHeaders : productionHeaders, "utf8");
console.log(preview ? "Preview noindex headers written." : "Versioned asset headers written.");
