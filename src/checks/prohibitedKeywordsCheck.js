import { ComplianceError } from "../utils/errors.js";

/**
 * Config:
 *  - banned: array of strings/regex-like (simple substring match for demo)
 *  - field: which field(s) to scan (default: ['title', 'body'])
 */
export const prohibitedKeywordsCheck = ({
  banned = [],
  fields = ["title", "body"],
} = {}) => {
  const lowerBanned = banned.map((b) => b.toLowerCase());
  return async ({ article }) => {
    const hits = [];
    for (const f of fields) {
      const txt = (article?.[f] || "").toLowerCase();
      for (const k of lowerBanned) {
        if (k && txt.includes(k)) hits.push({ field: f, keyword: k });
      }
    }
    if (hits.length) {
      return {
        ok: false,
        error: new ComplianceError(
          `Prohibited keywords present: ${hits
            .map((h) => `${h.keyword} in ${h.field}`)
            .join(", ")}`,
          {
            code: "MSN_BANNED_KEYWORD",
            check: "prohibitedKeywords",
            details: { hits },
          }
        ),
      };
    }
    return { ok: true };
  };
};
