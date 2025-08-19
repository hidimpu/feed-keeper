import { ComplianceError } from "../utils/errors.js";

/**
 * Config:
 *  - min: integer
 *  - max: integer
 *  - field: which field to measure (default: "body")
 */
export const bodyLengthCheck = ({
  min = 200,
  max = 5000,
  field = "body",
} = {}) => {
  return async ({ article }) => {
    const content = (article?.[field] || "").trim();
    const len = content.length;
    if (len < min || len > max) {
      return {
        ok: false,
        error: new ComplianceError(
          `Body length ${len} out of range [${min}, ${max}]`,
          {
            code: "MSN_BODY_LENGTH",
            check: "bodyLength",
            details: { len, min, max, field },
          }
        ),
      };
    }
    return { ok: true };
  };
};
