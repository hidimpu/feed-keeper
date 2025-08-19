# 📰 Feed Publishing Compliance System

![System Design Diagram](https://github.com/hidimpu/feed-keeper/blob/master/img.png?raw=true)

A backend module ensuring **only guideline-compliant content** is published to feeds like **MSN, Google News **, with:

- ✅ End-to-end traceability
- ✅ Easy future extensibility
- ✅ Strong testability & diagnostics

---

## 📌 Problem Statement

Build a final-gate system that publishes to external feeds **only** if an article passes that feed’s compliance rules. The system must provide:

1. End-to-end traceability of every publish attempt
2. Easy extensibility for new feeds (Apple News etc.)
3. Strong testability and self-diagnostics
4. Zero bypass: **no article reaches a feed without passing its checks**

---

## 🏗️ Architecture Overview

**Core components**

- **Feed Publishing Controller** — single entrypoint (`publish(article, feed, actor, trace)`); orchestrates checks then routes to the feed adapter.
- **Compliance Engine** — runs a **declarative, per-feed pipeline** of checks (e.g., body length, banned keywords, required metadata).
- **Check Registry** — maps check names in config (e.g., `bodyLength`, `prohibitedKeywords`, `requiredMetadata`) to implementations.
- **Feed Adapters** — `MSNAdapter`, `GoogleNewsAdapter` ; encapsulate protocol/mapping to each destination.
- **Audit Log** — append-only entries (`attempt → checks_completed → blocked/published`) with attemptId, feed, specVersion, and detailed errors.
- **Health/Monitor** — detects bypasses and spec drift (mismatched `specVersion`).

**Key properties**

- **Config-first** pipelines (`pipelines/<feed>.json`) to avoid `if (feed === ...)` sprawl.
- **Pure, testable checks** returning `{ ok, error? }`.
- **Spec versioning** to detect outdated configs.

---

## 💻 Run Locally (Quick Start)

> Prerequisites: **Node.js 18+** (ES Modules support)

```bash
# 1) Clone
git clone https://github.com/hidimpu/feed-keeper.git
cd feed-keeper

# 2) Install
npm install

# 3) Run sample scenarios (happy path, blocked cases, cross-feed example)
npm run samples

# 4) Optional health signals (bypass/spec drift)
npm run health

# 5) Library mode: start (acts as module bootstrap; import controller in your service)
npm start
```
