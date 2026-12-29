---
trigger: model_decision
description: Enforce the 18-domain pre-submission store audit (P0/P1/P2 pass/fail, hard block on any P0 failure) before submitting, uploading, tagging, or finalizing any Apple Mac/iOS App Store or Microsoft Store release.
---

Before preparing, packaging, uploading, tagging, or submitting any **Apple Mac App Store**, **Apple iOS/iPadOS App Store (including Mac Catalyst)**, or **Microsoft Store** release or update, read and execute the `pre-submission-store-audit` skill (including its `references/platform-checklists.md`).

Mandatory gates (grounded in Apple App Review Guidelines & Microsoft Store Policies, checked 2026-12-29):
- Emit a structured **P0 / P1 / P2** `PASS` / `FAIL` / `N/A` report with evidence across all 18 audit domains: privacy/support URLs, copy hygiene, AI disclosure/consent/safety (Apple 1.2 & 5.1.2(i), MS 11.16), account deletion & login/demo access (5.1.1(v), 4.8, MS 10.3), crashes/stability/performance (2.1, MS 10.4), accessibility (Apple labels & MS Narrator/keyboard), health/wellness disclaimers (1.4.1, MS 11.3), permissions/`PrivacyInfo.xcprivacy`/sandbox (2.4.5), unsigned-archive/sign-export CI signing, fresh current-UI screenshots (Apple RGB no-alpha; MS PNG-only), metadata/branding parity, store-native payments/IAP/restore (3.1.2, MS 10.8.1), age ratings/assurance, countries & EU DSA trader status, export compliance (`ITSAppUsesNonExemptEncryption`), reviewer notes, guest/free/paid E2E tests, and redacted secrets/hidden-features scan (2.5.19).
- **HARD BLOCK on P0:** Never submit, upload to App Store Connect or Partner Center, merge to a live release branch, or push submission tags (e.g., `mac-v*`) while **any P0 check is `FAIL` or unverified**.
- Never disturb an existing `Waiting for Review` submission; prepare follow-up fixes on a separate branch with incremented version and build numbers.
- Never print secret values in scans, diffs, or audit reports — report only `file:line` and rule ID.
