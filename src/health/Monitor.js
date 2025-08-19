// Lightweight monitoring signals derived from audit + pipeline versions.
export class Monitor {
  constructor({ engine, audit }) {
    this.engine = engine;
    this.audit = audit;
  }
  // Detect bypass: published without running checks (should never happen here).
  detectBypass() {
    const bypassed = this.audit.query(
      (e) => e.stage === "published" && !e.checksSpecVersion
    );
    return { count: bypassed.length, examples: bypassed.slice(0, 3) };
  }
  // Detect spec drift: clients claiming a different spec than current.
  specDrift(feed) {
    const current = this.engine.getSpecVersion(feed);
    const mismatches = this.audit.query(
      (e) =>
        e.feed === feed &&
        e.checksSpecVersion &&
        e.checksSpecVersion !== current
    );
    return {
      current,
      mismatches: mismatches.length,
      examples: mismatches.slice(0, 3),
    };
  }
}
