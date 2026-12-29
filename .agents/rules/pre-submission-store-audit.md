---
trigger: model_decision
description: Enforce pre-submission store audit gates (P0/P1/P2 pass/fail, block submission on any P0 failure) before submitting, uploading, tagging, or finalizing any Apple Mac/iOS App Store or Microsoft Store release.
---

Before preparing, packaging, uploading, tagging, or submitting any **Apple Mac App Store**, **Apple iOS/iPadOS App Store (including Mac Catalyst)**, or **Microsoft Store** release or update, read and execute the `pre-submission-store-audit` skill (including its `references/platform-checklists.md`).

Mandatory gates:
- Emit a structured **P0 / P1 / P2** `PASS` / `FAIL` / `N/A` report with evidence for all 14 audit domains (privacy/support URLs, copy hygiene, local vs third-party APIs, sandbox/entitlements, unsigned-archive/sign-export CI signing, fresh current-UI screenshots, metadata vs actual, subscriptions/IAP disclosure & restore, age rating, countries/availability, export compliance/encryption, reviewer notes, guest/free/paid E2E tests, and secrets/bundle scan).
- **HARD BLOCK on P0:** Never submit, upload to App Store Connect or Partner Center, merge to a live release branch, or push submission tags (e.g., `mac-v*`) while **any P0 check is `FAIL` or unverified**.
- Never disturb an existing `Waiting for Review` submission; prepare follow-up fixes on a separate branch with incremented version and build numbers.
- Never print secret values (keys, tokens, JWTs, passwords, `.p8`/`.p12` contents) in scans, diffs, or audit reports — report only `file:line` and pattern name.
