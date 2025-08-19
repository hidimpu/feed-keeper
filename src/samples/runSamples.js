import { CheckRegistry } from "../engine/CheckRegistry.js";
import { ComplianceEngine } from "../engine/ComplianceEngine.js";
import { FeedPublishingController } from "../controller/FeedPublishingController.js";
import { MSNAdapter } from "../feeds/msnAdapter.js";
import { GoogleNewsAdapter } from "../feeds/googleNewsAdapter.js";
import { auditLog } from "../audit/AuditLog.js";
import msn from "../pipelines/msn.json" with { type: "json" };
import googleNews from "../pipelines/googleNews.json" with { type: "json" };

const registry = new CheckRegistry();
const engine = new ComplianceEngine({
  registry,
  pipelines: { MSN: msn, GoogleNews: googleNews },
});
const controller = new FeedPublishingController({
  engine,
  adapters: {
    MSN: new MSNAdapter(),
    GoogleNews: new GoogleNewsAdapter(),
  },
});

// Sample articles
const passAll = {
  id: "A1",
  title: "City Council Approves New Park Initiative",
  thumbnail: "https://example.com/img/a1.jpg",
  author: "Jane Doe",
  category: "Local",
  body:
    "L".repeat(800) +
    " The council voted unanimously to expand green spaces...",
};

const failKeyword = {
  id: "A2",
  title: "Breaking: leak password dump shocks users",
  thumbnail: "https://example.com/img/a2.jpg",
  author: "John Roe",
  category: "Security",
  body: "Secure your accounts. ".repeat(60),
};

const blockedForMSNButOKForGoogle = {
  id: "A3",
  title: "Startup Raises Seed Funding",
  thumbnail: "https://example.com/img/a3.jpg",
  author: "Alex Kim",
  category: "Business",
  body: "Short piece.".repeat(10), // ~110-130 chars -> OK for GoogleNews min 100, too short for MSN min 250
};

async function run() {
  console.log("\n=== Scenario 1: Pass all checks (MSN) ===");
  try {
    const res = await controller.publish({
      article: passAll,
      feed: "MSN",
      actor: "qa@demo",
    });
    console.log("Published:", res);
  } catch (e) {
    console.error("Unexpected failure:", e);
  }

  console.log("\n=== Scenario 2: Fails prohibited keyword (MSN) ===");
  try {
    await controller.publish({
      article: failKeyword,
      feed: "MSN",
      actor: "qa@demo",
    });
  } catch (e) {
    console.log("Blocked as expected");
    console.log("Error name:", e.name);
    console.log("Feed:", e.feed);
    console.log("AttemptId:", e.attemptId);
    console.log(
      "Errors:",
      e.errors.map((er) => ({
        code: er.code,
        check: er.check,
        msg: er.message,
      }))
    );
  }

  console.log("\n=== Scenario 3: Blocked for MSN, clears for Google News ===");
  try {
    await controller.publish({
      article: blockedForMSNButOKForGoogle,
      feed: "MSN",
      actor: "qa@demo",
    });
  } catch (e) {
    console.log(
      "MSN blocked (expected):",
      e.errors.map((er) => er.code)
    );
  }
  try {
    const res2 = await controller.publish({
      article: blockedForMSNButOKForGoogle,
      feed: "GoogleNews",
      actor: "qa@demo",
    });
    console.log("Published to Google News:", res2);
  } catch (e) {
    console.error("Unexpected GN failure:", e);
  }

  console.log("\n=== Audit Log Snapshot ===");
  console.log(
    JSON.stringify(
      auditLog.query(() => true),
      null,
      2
    )
  );
}

run();
