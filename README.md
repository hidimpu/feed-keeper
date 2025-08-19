# Feed Gatekeeper (Reference Design)

A minimal, extensible compliance gate that ensures only guideline-compliant content is published to feeds (MSN, Google News), with end-to-end traceability.

## Why this design?

- **Single, final gate**: sits just before publish to avoid drift between pipelines and actual output.
- **Config-first** pipelines: add/modify checks per feed without code branching.
- **Audit-first**: every attempt logged with check outcomes and spec version.
- **Adapters**: per-feed publish logic isolated and testable.

## Architecture

- `FeedPublishingController` → orchestrates **ComplianceEngine** and then **FeedAdapter**.
- `ComplianceEngine` → composes checks from `pipelines/<feed>.json` via `CheckRegistry`.
- `checks/*` → small, pure functions returning `{ ok, error? }`.
- `audit/AuditLog` → append-only log; replace with DB/SIEM in production.
- `health/Monitor` → detect bypass/spec drift.

## Add a new feed

1. Create `src/pipelines/myFeed.json`:
   ```json
   { "specVersion": "myfeed-1.0.0", "checks": [{ "name": "requiredMetadata" }] }
   ```
