import { ComplianceError } from "../utils/errors.js";

/**
 * Config:
 *  - required: array of metadata fields required (e.g., title, thumbnail, author, category)
 *  - validators: optional object of per-field validation functions (demo: simple types/URL)
 */
function isUrlLike(x) {
  return typeof x === "string" && /^https?:\/\//.test(x);
}

export const requiredMetadataCheck = ({
  required = ["title", "thumbnail", "author", "category"],
  validators = {},
} = {}) => {
  return async ({ article }) => {
    const missing = [];
    const invalid = [];
    for (const f of required) {
      const v = article?.[f];
      if (
        v === undefined ||
        v === null ||
        (typeof v === "string" && v.trim() === "")
      ) {
        missing.push(f);
      } else if (validators[f]) {
        const ok = validators[f](v);
        if (!ok) invalid.push(f);
      } else {
        // sensible defaults
        if (f === "thumbnail" && !isUrlLike(v)) invalid.push(f);
      }
    }
    if (missing.length || invalid.length) {
      return {
        ok: false,
        error: new ComplianceError(
          `Metadata issues: missing=[${missing.join(
            ", "
          )}] invalid=[${invalid.join(", ")}]`,
          {
            code: "MSN_METADATA",
            check: "requiredMetadata",
            details: { missing, invalid },
          }
        ),
      };
    }
    return { ok: true };
  };
};
