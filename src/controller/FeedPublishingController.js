import { PublishBlockedError } from "../utils/errors.js";
import { auditLog } from "../audit/AuditLog.js";

export class FeedPublishingController {
  constructor({ engine, adapters }) {
    this.engine = engine;
    this.adapters = adapters; // map feed => adapter
  }

  async publish({ article, feed, actor = "system", trace = {} }) {
    const attempt = auditLog.append({
      stage: "attempt",
      actor,
      feed,
      articleId: article?.id,
      trace,
    });
    const checks = await this.engine.run(feed, { article, feed, trace });
    auditLog.append({
      stage: "checks_completed",
      attemptId: attempt.id,
      feed,
      articleId: article?.id,
      checksOk: checks.ok,
      errors: checks.errors?.map((e) => ({
        code: e.code,
        check: e.check,
        msg: e.message,
        details: e.details,
      })),
      checksSpecVersion: checks.specVersion,
    });

    if (!checks.ok) {
      const err = new PublishBlockedError(
        `Publish blocked: ${feed} compliance failed`,
        { feed, errors: checks.errors, attemptId: attempt.id }
      );
      auditLog.append({
        stage: "blocked",
        attemptId: attempt.id,
        feed,
        articleId: article?.id,
        reason: "compliance_failed",
      });
      throw err;
    }

    const adapter = this.adapters[feed];
    if (!adapter) throw new Error(`No adapter for feed: ${feed}`);

    const result = await adapter.publish(article);
    auditLog.append({
      stage: "published",
      attemptId: attempt.id,
      feed,
      articleId: article?.id,
      externalResult: result,
      checksSpecVersion: checks.specVersion,
    });
    return { attemptId: attempt.id, result };
  }
}
