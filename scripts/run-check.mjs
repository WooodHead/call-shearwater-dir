import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://callshearwater.windseed.app";

const opts =
  mode === "integration"
    ? [
        "--search-term", "Aircall",
        "--card-selector", "article.cs-rate-card",
        "--compare-btn", "Compare",
        "--compare-bar", "Open comparison",
        "--extra-route", "/tools/aircall",
        "--notfound-link", "Return to directory",
        "--playwright-path", pw,
      ]
    : [
        "--product-id", "call-shearwater-dir",
        "--brand", "CallShearwater",
        "--routes", "/,/zh,/ja,/de,/compare,/compare/aircall-vs-justcall,/budget,/budget/voip-5seats-3nums-2500sms-annual,/guides,/guides/business-voip-and-ccaas-seat-pricing-cliffs-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/aircall,/tools/quo-openphone,/tools/justcall,/tools/simpletexting",
      ];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
