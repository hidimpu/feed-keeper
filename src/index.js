import { CheckRegistry } from "./engine/CheckRegistry.js";
import { ComplianceEngine } from "./engine/ComplianceEngine.js";
import { MSNAdapter } from "./feeds/msnAdapter.js";
import { GoogleNewsAdapter } from "./feeds/googleNewsAdapter.js";
import { FeedPublishingController } from "./controller/FeedPublishingController.js";
import { auditLog } from "./audit/AuditLog.js";
import { Monitor } from "./health/Monitor.js";

import msn from "./pipelines/msn.json" with { type: "json" };
import googleNews from "./pipelines/googleNews.json" with { type: "json" };

const registry = new CheckRegistry();
const engine = new ComplianceEngine({
  registry,
  pipelines: {
    MSN: msn,
    GoogleNews: googleNews,
  },
});

const controller = new FeedPublishingController({
  engine,
  adapters: {
    MSN: new MSNAdapter(),
    GoogleNews: new GoogleNewsAdapter(),
  },
});

// Simple CLI-ish demo: node src/index.js --health
const arg = process.argv[2];
if (arg === "--health") {
  const monitor = new Monitor({ engine, audit: auditLog });
  console.log("health.bypass", monitor.detectBypass());
  console.log("health.specDrift.MSN", monitor.specDrift("MSN"));
  process.exit(0);
}

console.log(
  "Feed Gatekeeper ready. Import controller in your service or run samples via `npm run samples`."
);
