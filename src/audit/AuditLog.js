// Simple in-memory audit log for demo. Replace with DB or log sink in prod.
export class AuditLog {
  constructor() {
    this.entries = [];
  }
  append(entry) {
    const withId = {
      id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      ts: new Date().toISOString(),
      ...entry,
    };
    this.entries.push(withId);
    return withId;
  }
  query(filterFn = () => true) {
    return this.entries.filter(filterFn);
  }
}

export const auditLog = new AuditLog();

// Node 18 may not have crypto.randomUUID in all contexts:
import crypto from "crypto";
