import { productionHeaders } from "./cloudflare-asset-headers.mjs";
import fs from "node:fs";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const config = JSON.parse(fs.readFileSync("wrangler.production.jsonc", "utf8"));

if (config.name !== "tj-web" || config.workers_dev !== false || config.routes?.length) {
  throw new Error("Production guard failed: tj-web must have no routes and workers.dev disabled.");
}
if (config.vars?.CLOUDFLARE_PREVIEW !== "0") {
  throw new Error("Production guard failed: preview mode must be disabled.");
}
const hasValue = (name) => Boolean(process.env[name]?.trim());
const requiredAdVars = [
  "NEXT_PUBLIC_ADSENSE_CLIENT_ID",
  "NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP",
  "NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_TOP",
];
const missingAdVars = requiredAdVars.filter((name) => !hasValue(name));
if (!hasValue("NEXT_PUBLIC_ADSENSE_SLOT_HOME_SIDEBAR") && !hasValue("NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_SIDEBAR")) {
  missingAdVars.push("NEXT_PUBLIC_ADSENSE_SLOT_HOME_SIDEBAR or NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_SIDEBAR");
}
if (!hasValue("NEXT_PUBLIC_ADSENSE_SLOT_SKYSCRAPER_LEFT") && !hasValue("NEXT_PUBLIC_ADSENSE_SLOT_SKYSCRAPER_RIGHT")) {
  missingAdVars.push("NEXT_PUBLIC_ADSENSE_SLOT_SKYSCRAPER_LEFT or NEXT_PUBLIC_ADSENSE_SLOT_SKYSCRAPER_RIGHT");
}
if (missingAdVars.length > 0) {
  throw new Error(`Production guard failed: missing AdSense configuration: ${missingAdVars.join(", ")}.`);
}
if (!fs.existsSync(".open-next/worker.js")) {
  throw new Error("Missing production bundle. Run npm run cf:build:production first.");
}
if (fs.readFileSync(".open-next/assets/_headers", "utf8") !== productionHeaders) {
  throw new Error("Unexpected production headers. Rebuild before deploying.");
}
console.log("Production guard passed: no route, no workers.dev endpoint, no preview headers.");
