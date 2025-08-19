export class ComplianceError extends Error {
  constructor(message, { code, check, details } = {}) {
    super(message);
    this.name = "ComplianceError";
    this.code = code || "COMPLIANCE_FAILED";
    this.check = check || "unknown";
    this.details = details || {};
  }
}

export class PublishBlockedError extends Error {
  constructor(message, { feed, errors, attemptId } = {}) {
    super(message);
    this.name = "PublishBlockedError";
    this.feed = feed;
    this.errors = errors; // array of ComplianceError
    this.attemptId = attemptId;
  }
}
