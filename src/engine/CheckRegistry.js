import { bodyLengthCheck } from "../checks/bodyLengthCheck.js";
import { prohibitedKeywordsCheck } from "../checks/prohibitedKeywordsCheck.js";
import { requiredMetadataCheck } from "../checks/requiredMetadataCheck.js";

const knownChecks = {
  bodyLength: bodyLengthCheck,
  prohibitedKeywords: prohibitedKeywordsCheck,
  requiredMetadata: requiredMetadataCheck,
};

// Loadable registry that composes a pipeline (list of check descriptors) into runnable functions.
export class CheckRegistry {
  constructor() {}
  compilePipeline(pipelineDescriptor) {
    const { specVersion, checks } = pipelineDescriptor;
    const fns = checks.map((c) => {
      const impl = knownChecks[c.name];
      if (!impl) throw new Error(`Unknown check: ${c.name}`);
      return impl(c.config || {});
    });
    return {
      specVersion,
      runAll: async (ctx) => {
        const errors = [];
        for (const fn of fns) {
          const res = await fn(ctx);
          if (!res.ok) errors.push(res.error);
        }
        return { ok: errors.length === 0, errors };
      },
    };
  }
}
