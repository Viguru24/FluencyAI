---
name: pre-submission-store-audit
description: >-
  Run a comprehensive 18-domain pre-submission store audit for Apple Mac App Store,
  Apple iOS/iPadOS App Store (including Mac Catalyst / Designed for iPad), and
  Microsoft Store (MSIX/PWA/Win32) releases. Grounded in official Apple App Review
  Guidelines and Microsoft Store Policies (date checked: 2026-12-29). Covers privacy
  and support URLs, copy hygiene, AI disclosure/consent/content safety, account
  deletion and login/demo access, crashes/performance, accessibility, health/wellness
  claims, permissions/PrivacyInfo.xcprivacy/sandbox, signing/archive-unsigned CI,
  fresh current-UI screenshots, metadata parity, payments/IAP/subscriptions/restore,
  age ratings/age assurance, countries/EU DSA trader status, export compliance/encryption,
  reviewer notes, guest/free/paid E2E testing, and secrets/hidden-features scans.
  Outputs a P0/P1/P2 PASS/FAIL report and blocks submission on any P0 failure.
---

# Pre-Submission Store Audit

**Date Checked:** `2026-12-29`  
**Scope:** Apple Mac App Store · Apple iOS / iPadOS App Store (incl. Mac Catalyst) · Microsoft Store (MSIX / PWA / Win32)

> **HARD BLOCK:** Do **NOT** submit, upload to App Store Connect or Microsoft Partner Center, merge to a live release branch, or push submission tags (e.g., `mac-v*`) while **any P0 check is `FAIL` or unverified**.

For platform-specific pixel dimensions, manifest keys, `PrivacyInfo.xcprivacy` template, forbidden-pattern lists, and copy-paste PowerShell/Python verification commands, read [platform-checklists.md](./references/platform-checklists.md).

---

## Official Cited Sources (Verified HTTP 200 on 2026-12-29)

### Apple Developer & App Store Connect
- App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Common App Rejections: https://developer.apple.com/app-store/review/rejections/
- Screenshot Specifications (iOS / iPadOS / macOS): https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications
- App Privacy Details: https://developer.apple.com/app-store/app-privacy-details/
- Privacy Manifest Files (`PrivacyInfo.xcprivacy`): https://developer.apple.com/documentation/bundleresources/privacy-manifest-files
- Complying with Encryption Export Regulations: https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations
- Offering Account Deletion in Your App (5.1.1(v)): https://developer.apple.com/support/offering-account-deletion-in-your-app/
- EU Digital Services Act (DSA) Trader Requirements: https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/
- Overview of Accessibility Nutrition Labels: https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels/
- Age Ratings Values and Definitions: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/

### Microsoft Learn & Partner Center
- Microsoft Store Policies (10.x & 11.x, incl. 11.16 Live Generative AI): https://learn.microsoft.com/en-us/windows/apps/publish/store-policies
- Publishing Overview: https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/overview
- MSIX App Submission Checklist: https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/create-app-submission
- General App Submission Checklist: https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/create-app-submission
- Age Ratings (IARC): https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/age-ratings
- Publish a PWA to the Microsoft Store: https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/microsoft-store
- Provide In-App Purchases with the Digital Goods API: https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/digital-goods-api

---

## Non-Negotiable Safety Rules

1. **Protect live submissions:** Never disturb an existing `Waiting for Review` submission. Prepare next-version fixes on a dedicated branch with strictly incremented version and build numbers.
2. **Never print secrets:** Report only `file:line` and rule ID on any secret match. Never echo API keys, tokens, JWTs, Apple IDs, app-specific passwords, `.p8`/`.p12` contents, or `.env` values.
3. **Verify live evidence:** Mark a check `PASS` only after checking the actual file, build output, HTTP response, or image pixel properties. Anything unverified must be explicitly labeled `FAIL` (if P0) or `UNVERIFIED` with reason.
4. **Audit first, never auto-submit:** Never trigger App Store Connect / Partner Center uploads unless the user explicitly approves after `P0 FAIL = 0`.

---

## Severity Rubric

| Severity | Meaning | Submission Effect |
| :--- | :--- | :--- |
| **P0 — Blocker** | Rejection risk, missing privacy/support links, billing policy violation, unconsented/unfiltered AI, medical/harm claim, missing `PrivacyInfo.xcprivacy`/export flag, leaked secret, broken core flow, broken signing, or missing account deletion | **BLOCKS SUBMISSION** (`0 FAIL` required) |
| **P1 — High** | Stale/wrong-size screenshots, sandbox-incompatible calls, missing accessibility labels on core flows, cross-platform copy leak, missing reviewer notes, age/country gaps | Strongly fix before submission |
| **P2 — Polish** | Hardcoded tier badge, minor brand typo, personal placeholder text, minor casing/copy polish, asset size optimization | Fix before submit or track for next update |

---

## 18-Domain Audit Checklist

Evaluate every domain for the target store(s). Mark inapplicable items `N/A` with a 1-line justification.

### 1. Privacy & Support URLs (In-App + Listing Match) — `P0`
*Citations: Apple 5.1.1 / 3.1.2(c) / 1.2 · Microsoft Policy 10.5*
- Verify Privacy Policy and Support URLs return **HTTP 200** live over HTTPS.
- Inspect raw HTML (not just rendered browser DOM) to confirm contact email is literal and not obfuscated by Cloudflare (`<!--email_off-->...<!--/email_off-->`).
- Confirm accuracy **per platform** (e.g., separate local-only Mac `/privacy-mac` vs cloud Windows `/privacy`).
- Confirm clickable in-app links exist on **Paywall**, **Account / Subscription**, **AI Consent**, and **Settings** views and match Store listing metadata identically.

### 2. Copy Hygiene (Placeholders, Typos, Hardcoded Tiers, Cross-Platform Leaks) — `P0` / `P1` / `P2`
*Citations: Apple 2.1 / 2.3 · Microsoft Policy 10.1 / 11.2*
- Zero `"Lorem ipsum"`, `"TODO"`, `"FIXME"`, `"Coming Soon"`, `"Button 1"`, or personal developer names in user-facing UI (`P1`/`P2`).
- Zero developer instructions leaked to end users (e.g., `"Set GEMINI_API_KEY inside your Secrets panel"`) (`P0`).
- Exact brand spelling unified everywhere (e.g., no `"Cosmo Whisperer"`, no `"English Tutor"` vs `"FluencyAI"`) (`P1`/`P2`).
- Tier badges (e.g., `"PRO EDITION"` / `"FREE EDITION"`) bound dynamically to live entitlement state — never hardcoded (`P2`).
- Zero seeded/demo stats in production builds (`P1`).
- Zero cross-platform leaks (e.g., Windows `"PowerShell"` in a macOS app, or mentioning Android in an iOS listing) (`P1`).

### 3. AI Disclosure, Consent & Content Safety — `P0`
*Citations: Apple 1.2 (UGC & Generative AI), 5.1.2(i) (Third-Party AI Data Sharing), 2.5.19 · Microsoft Policy 11.16 (Live Generative AI Content)*
- **Third-Party AI Data Sharing (Apple 5.1.2(i)):** Clear disclosure of *what data* is sent, *which third-party AI provider* receives it, and *explicit user consent* **enforced in code before EVERY network call** (chat, in-flow query, classifier, flow generator).
- **Generative AI Safety (Apple 1.2 & Microsoft 11.16):** Proactive filtering, built-in **Report / Flag** action on AI outputs, ability to block abusive prompts/users, and accessible developer contact info.
- **Metadata Declaration (MS 11.16):** Live generative AI explicitly declared in Partner Center & store listing metadata.
- **Local-Only Honesty:** If claiming local/on-device processing or no-account operation, zero user-facing mentions of third-party AI vendors/models, zero hidden API key inputs, zero hardcoded enterprise/PIN unlock codes bypassing IAP, and runtime code must actually work locally (flag dead/unauthenticated cloud calls as **P0**).
- **AI Companions:** Any AI companion engaging in romantic/sexual content requires an **18+** age rating.

### 4. Account Deletion, Login & Demo Access — `P0`
*Citations: Apple 5.1.1(v), 4.8 (Sign in with Apple), 2.1 · Microsoft Policy 10.3*
- **Account Deletion (Apple 5.1.1(v)):** If account creation exists, users must be able to initiate **full deletion** (record + personal data, not just deactivation) inside the app; test with a throwaway account.
- **Sign in with Apple (Apple 4.8):** If using third-party/social login (Google, Facebook, etc.), offer equivalent Sign in with Apple.
- **No Blocking Walls on First Launch (Apple 2.1 / MS 10.3):** Reviewers must be able to reach core app value without entering a personal API key, SMS/MFA code, or paid external subscription. Provide non-MFA demo credentials with populated data, or confirm `"No account required"` works end-to-end.

### 5. Crashes, Stability & Performance — `P0`
*Citations: Apple 2.1 (App Completeness) · Microsoft Policy 10.4 (Usability) & WACK*
- Zero crashes on launch or primary actions; test Release build on real device / clean VM (and WACK for Windows MSIX).
- Zero dead buttons (e.g., `"Not Now"` doing nothing when embedded inline instead of presented as a sheet), zero infinite loading spinners, zero unhandled network/timeout exceptions.
- Verify offline / empty-network behavior degrades gracefully with actionable feedback.

### 6. Accessibility — `P1`
*Citations: Apple Accessibility Nutrition Labels & Guideline 4.0 · Microsoft Partner Center Accessibility*
- Audit core user journeys (onboarding, main screen, session, paywall/checkout, settings) for:
  - **VoiceOver / Windows Narrator:** Meaningful `accessibilityLabel` / ARIA labels on icon-only buttons, toggles, and controls.
  - **Larger Text / Dynamic Type:** Scales cleanly (≥200% where declared) without clipping or overlapping text.
  - **Sufficient Contrast & Differentiate Without Color Alone.**
  - **Keyboard Navigation / Full Keyboard Access** & **Reduced Motion**.
- Only declare Accessibility Nutrition Labels / Partner Center accessibility tags that actually pass across essential journeys.

### 7. Health, Wellness & Regulated Content Safety — `P0` / `P1`
*Citations: Apple 1.4.1 (Physical Harm / Medical Claims) · Microsoft Policy 11.3 (Risk of Harm)*
- Wellness, meditation, acupressure/energy, fitness, or AI advice apps **must include a clear non-medical educational disclaimer** (not a substitute for professional medical advice, diagnosis, or treatment).
- Scrub unverified acute-emergency, cure, or disease-prevention claims (e.g., `"stroke (within 24 hours)"`, `"tumors"`, `"leukaemia"`, `"breast CA prevention"`, `"Parkinson's disease"`, `"DNA cell repair"`, `"chemotherapy recovery"`) — replace with accurate general wellness/relaxation wording.

### 8. Permissions, Privacy Manifest & Sandbox — `P0` / `P1`
*Citations: Apple 2.4.5 (Mac Sandbox), `PrivacyInfo.xcprivacy` · Microsoft Policy 10.2 / 10.5*
- **Mac Sandbox (`ENABLE_APP_SANDBOX = YES`):** Zero `/usr/bin/tccutil`, `/usr/bin/killall`, privileged helpers, or out-of-container writes. Replace with System Settings deep links.
- **Apple Privacy Manifest (`PrivacyInfo.xcprivacy`):** Present in app bundle Resources target! Declare `NSPrivacyTracking`, `NSPrivacyTrackingDomains`, `NSPrivacyCollectedDataTypes`, and `NSPrivacyAccessedAPITypes` (e.g., `NSPrivacyAccessedAPICategoryUserDefaults` reason `CA92.1` when using `UserDefaults`).
- **Usage Descriptions & Capabilities:** Every `Info.plist` key (`NSMicrophoneUsageDescription`, `NSSpeechRecognitionUsageDescription`, `NSAppleEventsUsageDescription`) / `AppxManifest.xml` capability and `LSApplicationCategoryType` matches real runtime usage.

### 9. Signing, Packaging & CI Build Hygiene — `P0`
*Citations: Apple Distribution & Xcode Signing · Microsoft MSIX/PWA Packaging*
- **Ephemeral CI Runners (Apple):** Archive **unsigned** (`CODE_SIGNING_ALLOWED=NO`), ad-hoc sign if needed, and **sign at export** with cloud-managed Apple Distribution certificate via App Store Connect API key (prevents orphaned Development certs).
- **Strict Version Bump:** `MARKETING_VERSION` + `CURRENT_PROJECT_VERSION` (Apple) or MSIX package version strictly exceed the last uploaded/live build.
- **Protect Live Reviews:** Never push to `main`, push `mac-v*` tags, or trigger upload workflows while a prior build is `Waiting for Review`.
- **Clean Release Build:** Verify Release + Debug builds compile cleanly and any local-only build-patch script guards on `CI`.

### 10. Fresh Screenshots & Store Media — `P1` (`P0` if fake/wrong app)
*Citations: Apple Screenshot Specifications · Microsoft App Submission Checklist*
- Captured from the **actual current build** — zero AI mockups, obsolete concepts, removed tabs, browser bookmarks, or cloud dashboards (Netlify/Azure).
- **Apple:** PNG/JPEG, sRGB or Display P3, **24-bit RGB with NO alpha channel**, 1–10 shots per slot:
  - **macOS:** 16:10 exact (`2880×1800`, `2560×1600`, `1440×900`, or `1280×800`).
  - **iPhone:** Medium Dynamic Island slot (`1206×2622` or `1179×2556`) / Pro Max (`1320×2868` or `1290×2796`).
  - **iPad:** Required if `TARGETED_DEVICE_FAMILY` includes `2` (13": `2064×2752` or `2048×2732`).
- **Microsoft Store:** **`.png` ONLY**, max **50 MB**, desktop **`1366×768` to `3840×2160`**, 1–10 shots (4+ recommended), captions ≤200 chars, **keep key UI in top two-thirds**.
- No red error/permission banners, no contradictory hardcoded prices, no personal emails/names, no typos.

### 11. Metadata, Branding & Minimum Functionality Parity — `P0` / `P1`
*Citations: Apple 2.3 (Accurate Metadata) & 4.2 (Minimum Functionality) · Microsoft Policy 10.1 & 11.2*
- Listing title, subtitle, description, "What's New", manifest display name, HTML `<title>`, privacy nutrition labels, free vs paid scope, and icons match the actual shipped app across all live routes (with 301 redirects for legacy paths).
- Confirm genuine utility/native value (not a broken wrapper or duplicate) and zero unauthorized third-party trademarks/logos.

### 12. Payments, Subscriptions & IAP Disclosure / Restore — `P0`
*Citations: Apple 3.1.1 / 3.1.2 (Subscriptions & IAP) · Microsoft Policy 10.8 / 10.8.1*
- **Platform-Native Billing Only:** Apple **StoreKit 2** or Microsoft Store **Digital Goods API / `Windows.Services.Store`**.
- **HARD FAIL (P0):** Any Stripe/PayPal/external web card checkout form, simulated upgrade toggle, or unlock code inside a Store build.
- **Disclosures:** Live localized price from Store API (never hardcoded `"£20.00"` or `"$4.99"` shown to global Release users), clear one-time vs auto-renewing terms (min 7-day subscription, cross-device availability), **Restore Purchases**, **Manage Subscription** (for subs), and clickable **Privacy Policy**, **Support**, and **Terms / Apple Standard EULA** links.
- **Entitlement Hygiene:** Handle `Transaction.updates`, verify revocations/refunds (`isPremium = entitled`, not one-way sticky `true`), and isolate future-submission paywalls cleanly behind build flags.

### 13. Age Ratings & Age Assurance — `P1`
*Citations: Apple Age Ratings Values & Definitions · Microsoft IARC Age Ratings*
- Complete Apple App Store Connect age rating questionnaire (including Shared Location, Dating/Relationships, unfettered web access, and **18+ for romantic/sexual AI companions**; note **Declared Age Range API / PermissionKit** if region requires).
- Complete Microsoft Partner Center **IARC** questionnaire accurately for global market classifications.

### 14. Countries, Markets & Regional Compliance — `P0` / `P1`
*Citations: Apple EU DSA Trader Requirements · Microsoft Policy 11.10*
- **Apple EU DSA (Articles 30–31):** Confirm Trader vs Non-Trader self-assessment and verified contact info in App Store Connect — missing status blocks or removes apps from all 27 EU storefronts (**P0** if distributing in EU).
- Confirm intended countries/territories, regional pricing tiers, pre-order/phased release settings, and compliance with local cultural/legal restrictions (Microsoft 11.10).

### 15. Export Compliance & Encryption — `P0` / `P1`
*Citations: Apple Encryption Export Regulations · Microsoft App Developer Agreement*
- **Apple:** Explicitly set `INFOPLIST_KEY_ITSAppUsesNonExemptEncryption` (in `project.pbxproj` / `Info.plist` — **NOT** solely inside a local-only build script skipped on CI!). Use `NO` only if strictly standard OS HTTPS/TLS or exempt cryptography; if custom AES-256 vaults or third-party crypto exist, verify exemption status and documentation.
- **Microsoft:** Confirm EAR cryptographic export declarations in Partner Center match actual app behavior.

### 16. Reviewer Notes & Certification Instructions — `P1`
*Citations: Apple 2.1 / App Review Info · Microsoft Policy 10.3*
- Include clear, concise Reviewer / Certification Notes covering:
  - Demo account credentials (non-MFA, populated data) **or** explicit `"No account or sign-in required"`.
  - How to exercise core features, microphone/optional-permission fallbacks, and AI consent flow.
  - How to test IAP/subscription purchase & **Restore Purchases** in Sandbox.
  - Explanation of any optional BYO API key / gateway quota behavior.

### 17. End-to-End Functional Path Testing — `P0`
*Citations: Apple 2.1 · Microsoft Policy 10.3 / 10.4*
- Verify and record evidence for every supported path:
  - **Guest mode** (if supported)
  - **Free tier** (core flows work, server-side quota enforced for cloud features)
  - **Paid / Pro tier** (unlock, entitlement check, **Restore Purchases**, revocation handling)
  - **Fallbacks** (mic denied / typed input, offline / no API key, account deletion on a throwaway account if accounts exist).

### 18. Secrets, Built Bundle & Hidden Features Scan — `P0`
*Citations: Apple 2.5.19 (Hidden Features) · Microsoft Policy 10.2 (Security)*
- Confirm zero hidden/dormant review-bypass features, remote kill-switches, or undocumented unlock PINs.
- Run redacted secrets scan across git diff, tracked source, CI workflows, docs, and **built client bundles** (`dist/`, `.app`, `.msix`) for API keys, bearer tokens, JWT secrets, Apple IDs/app-specific passwords, `.p8`/`.p12`/`.pfx`, and `.env` files.
- **Output rule:** Report only `file:line` and rule ID — **never print secret values**.

---

## Mandatory Report Format

```markdown
# Pre-Submission Store Audit — <App Name> (<Platform> <Version/Build>)
**Date Audited:** YYYY-MM-DD | **Branch / Commit:** <ref>

## Verdict: BLOCKED | READY WITH WARNINGS | PASS
- **P0 (Blockers):** X PASS / Y FAIL / Z N/A
- **P1 (High):** X PASS / Y FAIL / Z N/A
- **P2 (Polish):** X PASS / Y FAIL / Z N/A
- **Submission Gate:** BLOCKED (fix all P0 items before submitting) | ELIGIBLE TO SUBMIT

## 18-Domain Checklist Results

| ID | Severity | Domain | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| 01 | P0 | Privacy & Support URLs | PASS/FAIL/N/A | ... |
| 02 | P0/P1/P2 | Copy Hygiene | ... | ... |
| 03 | P0 | AI Disclosure, Consent & Safety | ... | ... |
| 04 | P0 | Account Deletion, Login & Demo | ... | ... |
| 05 | P0 | Crashes, Stability & Performance | ... | ... |
| 06 | P1 | Accessibility | ... | ... |
| 07 | P0/P1 | Health & Wellness Disclaimers | ... | ... |
| 08 | P0/P1 | Permissions, PrivacyInfo & Sandbox | ... | ... |
| 09 | P0 | Signing, Packaging & CI | ... | ... |
| 10 | P1 | Fresh Screenshots & Store Media | ... | ... |
| 11 | P0/P1 | Metadata & Minimum Functionality | ... | ... |
| 12 | P0 | Payments, Subscriptions & Restore | ... | ... |
| 13 | P1 | Age Ratings & Age Assurance | ... | ... |
| 14 | P0/P1 | Countries & EU DSA Compliance | ... | ... |
| 15 | P0/P1 | Export Compliance & Encryption | ... | ... |
| 16 | P1 | Reviewer Notes | ... | ... |
| 17 | P0 | E2E Testing (Guest/Free/Paid) | ... | ... |
| 18 | P0 | Secrets & Hidden Features Scan | ... | ... |

## P0 Blockers (Must Fix Before Submission)
- [ ] ... (with clickable `file:///` links)

## P1 / P2 Follow-Ups & Reviewer Notes
- [ ] ...
```
