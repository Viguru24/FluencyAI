---
name: pre-submission-store-audit
description: >-
  Run a reusable pre-submission store audit for Apple Mac App Store, Apple iOS/iPadOS
  App Store (including Mac Catalyst), and Microsoft Store (MSIX/PWA/Win32) releases.
  Checks privacy and support URLs, copy hygiene, local vs third-party API claims,
  sandbox entitlements, signing and unsigned-archive CI workflows, fresh current-UI
  screenshots, metadata parity, subscriptions/IAP disclosures and restore, age rating,
  countries/availability, export compliance/encryption, reviewer notes, guest/free/paid
  path testing, and secrets scans. Outputs a P0/P1/P2 PASS/FAIL report and blocks
  submission on any P0 failure. Use whenever preparing, auditing, packaging, uploading,
  or reviewing any app store release or update.
---

# Pre-Submission Store Audit

Reusable release gate for **Apple Mac App Store**, **Apple iOS / iPadOS App Store (including Mac Catalyst)**, and **Microsoft Store (MSIX / PWA / Win32)**.

> **HARD BLOCK:** Do **NOT** submit, upload to App Store Connect or Microsoft Partner Center, merge to a live release branch, or push submission tags (e.g., `mac-v*`) while **any P0 check is `FAIL` or unverified**.

For platform-specific pixel dimensions, manifest keys, forbidden-pattern lists, and copy-paste verification commands (Windows PowerShell 5.1 & macOS/bash), read [platform-checklists.md](./references/platform-checklists.md).

---

## Non-Negotiable Safety Rules

1. **Protect live submissions:** Never disturb an existing `Waiting for Review` submission. Put fixes for the next version on a dedicated branch with strictly incremented version and build numbers.
2. **Never print secrets:** Report only `file:line` and pattern name when a secrets scan hits. Never echo API keys, tokens, JWTs, Apple IDs, app-specific passwords, `.p8`/`.p12` contents, or `.env` values.
3. **Verify live evidence:** Mark a check `PASS` only after checking the actual file, build output, HTTP response, or screenshot pixel properties in the current session. Unchecked items must be marked `FAIL` (if P0) or `UNVERIFIED` with exact reason.
4. **No silent edits to store submissions:** This skill audits and reports first. Never trigger store upload/submit workflows unless the user explicitly asks after `P0 FAIL = 0`.

---

## Severity Rubric

| Severity | Meaning | Submission Effect |
| :--- | :--- | :--- |
| **P0 — Blocker** | Rejection risk, missing legal/privacy links, billing policy violation, leaked secret, broken core flow, false local/privacy claim, broken signing, or missing account deletion when accounts exist | **BLOCKS SUBMISSION** (`0 FAIL` required) |
| **P1 — High** | Stale screenshots, sandbox-incompatible calls, misleading metadata, cross-platform copy leak, missing reviewer notes, or unverified secondary flow | Strongly fix before submission |
| **P2 — Polish** | Hardcoded tier badge, minor brand typo, personal placeholder text, unoptimized asset size, or minor UX inconsistency | Fix before submit or track for next update |

---

## Audit Workflow (14 Required Domains)

Execute every domain applicable to the target store(s). Mark platform-inapplicable items `N/A` with a 1-line reason.

### 1. Privacy & Support URLs (In-App + Listing Match) — `P0`
- Verify Privacy Policy and Support URLs return **HTTP 200** live over HTTPS.
- Inspect raw HTML (not just JS-rendered DOM) to confirm contact email is literal and readable (watch for Cloudflare email obfuscation — wrap with `<!--email_off-->...<!--/email_off-->`).
- Confirm content accurately matches the **specific platform** (e.g., separate Mac local-only `/privacy-mac` vs Windows cloud `/privacy`; do not break existing platform pages).
- Verify clickable in-app links exist on **Paywall**, **Account/Subscription**, and **Settings** screens and match the URLs entered in App Store Connect / Partner Center.

### 2. Copy Hygiene (Placeholders, Typos, Hardcoded Tiers, Cross-Platform Leaks) — `P1` / `P2`
- Scan UI strings for personal/developer names, `"TODO"`, `"lorem ipsum"`, `"example"`, or fake placeholder emails/keys (`P2`).
- Check exact app/brand spelling everywhere (e.g., no `"Cosmo Whisperer"` vs `"CosmoWhisper"`, no legacy product names, no `"English Tutor"` vs `"FluencyAI"`) (`P1`/`P2`).
- Confirm tier/edition badges (e.g., `"PRO EDITION"` vs `"FREE EDITION"`) bind dynamically to live entitlement state — never hardcoded (`P2`).
- Confirm zero seeded/demo stats ship in production builds (`P1`).
- Confirm zero cross-platform leaks (e.g., Windows `"PowerShell"` or Ctrl shortcuts inside a macOS app, or macOS instructions in a Windows MSIX) (`P1`).

### 3. Local-Only / Privacy Claims vs Third-Party APIs — `P0`
- If the app or listing claims local/on-device processing or "no account / no cloud":
  - Confirm **zero** user-facing mentions of third-party AI vendors or cloud models (e.g., Groq, OpenAI, Llama, Mixtral) in views, onboarding, language hints, menus, or logs.
  - Confirm **zero** hidden API key input fields or hardcoded unlock/enterprise bypass codes (e.g., 5-digit PIN unlocking custom keys — Apple Guideline 3.1.1 / 2.3.1 rejection).
  - Verify **actual runtime code** matches the claim. If an audio/chat service still calls an external endpoint without an API key or auth, flag as **P0 FAIL**.

### 4. Sandbox & Platform Entitlements — `P0` / `P1`
- Sandboxed macOS (`ENABLE_APP_SANDBOX = YES`) / iOS / MSIX apps must contain **zero** sandbox-incompatible shell executions (`/usr/bin/tccutil`, `/usr/bin/killall`, privileged scripts, writes outside container). Replace with OS Settings deep links (`x-apple.systempreferences:...`).
- Verify entitlements file, `LSApplicationCategoryType` (macOS), and every `Info.plist` / `AppxManifest.xml` permission usage description match actual runtime features (no unused sensitive entitlements, no missing descriptions for mic/speech/camera/AppleEvents).

### 5. Signing, Packaging & CI Build Hygiene — `P0`
- **Apple CI on ephemeral runners:** Confirm the workflow **archives unsigned (`CODE_SIGNING_ALLOWED=NO`) and signs at export** using the cloud-managed distribution certificate via App Store Connect API key (avoids orphaned Apple Development certificates and `"already has an Apple Development signing certificate"` failures).
- Confirm `MARKETING_VERSION` / `CURRENT_PROJECT_VERSION` (Apple) or package version (MSIX) strictly exceed the last uploaded/live build.
- Confirm Release build succeeds cleanly (plus Debug/unit/UI tests where applicable) and no workflow accidentally auto-submits or triggers on unintended branches/tags.

### 6. Fresh Screenshots of Current UI — `P1` (or `P0` if clearly fake/wrong app)
- Capture from the **actual current build** — never use AI-generated mockups, obsolete concepts, or unrelated browser/Netlify/Azure dashboards.
- Verify exact store dimensions, aspect ratio, and color format:
  - **Mac App Store:** 16:10 (`2880×1800`, `2560×1600`, `1440×900`, or `1280×800`), **24-bit RGB, NO alpha channel**.
  - **iOS / iPadOS:** Required 6.9"/6.7"/6.5" iPhone and 13"/12.9" iPad sizes, no alpha channel.
  - **Microsoft Store:** 16:9 (`1366×768`+ recommended `1920×1080`) PNG/JPEG.
- Confirm no removed/stale tabs, no personal bookmarks/names, no red error or missing-permission banners, no contradictory hardcoded prices, and no unreplaced typos.

### 7. Metadata vs Actual App Behavior — `P0` / `P1`
- Compare Store listing title, subtitle, manifest display name, HTML `<title>`, description, "What's New", privacy nutrition labels, free vs paid scope, and account requirements against the live app & routes.
- Verify redirects for any legacy URLs (e.g., 301 from old brand path to live route).
- If the app supports user accounts: verify **in-app account deletion** actually deletes the account and user data end-to-end (`DELETE /api/auth/me` or equivalent — Apple Guideline 5.1.1(v) & Microsoft policy).

### 8. Subscriptions & IAP Disclosure / Restore — `P0`
- Store builds **must** use platform-native billing: Apple **StoreKit 2** or Microsoft Store **Digital Goods API / `Windows.Services.Store`**.
- **HARD FAIL (P0):** Any Stripe/PayPal/external web card checkout form or simulated purchase toggle enabled inside a Store build.
- Verify paywall displays:
  - Live localized price from Store API (not hardcoded currency string in production).
  - Clear auto-renewal terms & cancellation instructions.
  - Working **Restore Purchases** and **Manage Subscription** actions.
  - Clickable **Privacy Policy**, **Support**, and **Terms / Standard EULA** links.
- Confirm product/add-on IDs match App Store Connect / Partner Center exactly (and if Pro ships in a follow-up submission, verify the feature flag cleanly isolates Submission 1 Free).

### 9. Age Rating — `P1`
- Confirm Apple Age Rating questionnaire / Microsoft Store IARC rating accurately reflects AI-generated content, chat, web access, external links, or health/wellness disclaimers.

### 10. Countries / Territories & Availability — `P1`
- Confirm target countries/territories, regional pricing/currencies, pre-order/phased release settings, and required regulatory declarations (e.g., Apple EU DSA trader status) are set intentionally.

### 11. Export Compliance / Encryption — `P0` / `P1`
- Verify `ITSAppUsesNonExemptEncryption` in `Info.plist` (Apple) and Partner Center export compliance declaration (Microsoft) match actual cryptography:
  - Standard OS HTTPS/TLS only → exempt (`NO`).
  - Custom AES-256 encrypted backup vault or third-party crypto library → confirm exemption eligibility or declare accurately and provide documentation if required.

### 12. Reviewer Notes & Testing Instructions — `P1`
- Confirm App Review / Certification notes clearly state:
  - Whether an account is required (give working demo credentials or state `"No account or sign-in required"`).
  - Step-by-step instructions to exercise core features, microphone/hardware usage, and optional-permission fallbacks (e.g., in-app Dictation Test box without Accessibility).
  - How to test IAP/subscriptions and Restore Purchases in Sandbox.
  - Any backend gateway/quota expectations or regional notes.

### 13. End-to-End Path Testing (Guest / Free / Paid) — `P0`
- Test and record evidence for every supported user tier:
  - **Guest mode** (if supported): loads cleanly, works within guest limits, no auth crashes.
  - **Free tier** (signed-in or unpurchased): core feature works, quota/paywall enforced **server-side** (for cloud features) and client-side.
  - **Paid / Pro tier**: entitlement unlocks expected features/models/quotas; Restore Purchases restores state cleanly.
  - **Fallbacks**: mic-denied / typed fallback, offline/network error handling, and **account deletion** on a throwaway account (if accounts exist).

### 14. Secrets & Built Bundle Scan — `P0`
- Scan git diff, tracked source, CI workflows, docs, and **built client bundles** (`dist/`, `.app`, `.msix`) for API keys, bearer tokens, JWT secrets, Apple IDs/app-specific passwords, `.p8`/`.p12`/`.pfx` files, `.env` files, and private keys.
- Confirm compromised keys were rotated/revoked and old keys are rejected by the server.
- **Output rule:** Report only `path:line` and rule ID — **never print the matched value**.

---

## Required Report Format

Always emit the final audit using this structure:

```markdown
# Pre-Submission Store Audit — <App Name> (<Platform> <Version/Build>)

## Verdict: BLOCKED | READY WITH WARNINGS | PASS
- **P0 (Blockers):** X PASS / Y FAIL / Z N/A
- **P1 (High):** X PASS / Y FAIL / Z N/A
- **P2 (Polish):** X PASS / Y FAIL / Z N/A
- **Submission Gate:** BLOCKED (fix all P0 items before submitting) | ELIGIBLE TO SUBMIT

## Checklist Results

| ID | Severity | Domain | Check | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | P0 | Privacy & Support URLs | Live HTTP 200 + literal email + in-app links match listing | PASS/FAIL/N/A | ... |
| 02 | P1/P2 | Copy Hygiene | No placeholders, typos, hardcoded tiers, demo stats, or cross-platform leaks | ... | ... |
| 03 | P0 | Local vs 3rd-Party API | Claims match runtime; no hidden keys or unlock codes | ... | ... |
| 04 | P0/P1 | Sandbox & Entitlements | No tccutil/killall/privileged calls; entitlements & Info.plist clean | ... | ... |
| 05 | P0 | Signing & CI Build | Archive unsigned, sign at export; version bumped; live submission untouched | ... | ... |
| 06 | P1 | Screenshots | Fresh current UI, exact dimensions, 24-bit RGB no-alpha (Mac/iOS), clean state | ... | ... |
| 07 | P0/P1 | Metadata vs Actual | Listing, manifest, routes, privacy labels & account deletion match reality | ... | ... |
| 08 | P0 | Subscriptions & IAP | Store-native billing only; price, terms, restore, manage, legal links | ... | ... |
| 09 | P1 | Age Rating | Apple age rating / IARC questionnaire matches features | ... | ... |
| 10 | P1 | Countries & Availability | Territories, pricing, EU DSA trader status verified | ... | ... |
| 11 | P0/P1 | Export Compliance | ITSAppUsesNonExemptEncryption / export declaration accurate | ... | ... |
| 12 | P1 | Reviewer Notes | Demo creds or no-account note, test steps, permission fallbacks | ... | ... |
| 13 | P0 | E2E Testing | Guest / Free / Paid / Restore / Delete verified | ... | ... |
| 14 | P0 | Secrets Scan | Source, CI & built bundle clean (no values printed) | ... | ... |

## P0 Blockers (Must Fix Before Submission)
- [ ] ... (include clickable `file:///` links)

## P1 / P2 Follow-Ups
- [ ] ...
```
