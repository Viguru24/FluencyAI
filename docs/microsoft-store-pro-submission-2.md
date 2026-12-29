# FluencyAI Pro — Microsoft Store Billing & Submission 2 Rollout Guide

**App Store ID:** `9MX6BTNZ0TH3`  
**Package Identity:** `MicroMeadow.FluencyAI` / `CN=E79B034B-3211-490A-96BE-648E426FE339`  
**Live PWA URL:** `https://api.cosmowhisper.com/tutor/`  
**Privacy Policy:** `https://api.cosmowhisper.com/tutor/privacy.html`

---

## Submission 1 (Free) vs Submission 2 (Pro Subscriptions)

Microsoft Partner Center requires the parent app (Submission 1) to be certified/published before subscription add-ons can go live.

- **Submission 1 (Now — Ready):** Ship with default `VITE_ENABLE_STORE_BILLING` unset (`false`). The app is cleanly **Free**, with zero payment UI, zero Stripe card forms, and live server-side gateway quotas already active (`30 AI turns/day` Free tier).
- **Submission 2 (After Submission 1 is published):** Create the add-ons below in Partner Center, add the Entra ID verification secrets on `ra`, rebuild with `VITE_ENABLE_STORE_BILLING=true`, bump the MSIX version (e.g. `1.0.0.0` → `1.1.0.0`), and submit.

---

## Exact Partner Center Add-on IDs & Pricing

Create two **Subscription** add-ons under *FluencyAI → Add-ons → New add-on → Subscription* in Microsoft Partner Center:

| Field | Monthly Add-on | Annual Add-on |
|---|---|---|
| **Product ID (must match code)** | `fluencyai_pro_monthly` | `fluencyai_pro_annual` |
| **Type** | Subscription | Subscription |
| **Billing Period** | 1 month | 1 year |
| **Free Trial** | 7 days (recommended) | 7 days (recommended) |
| **UK Base Price** | **£6.99 / month** | **£49.99 / year** (~40% savings) |
| **US Base Price** | **$7.99 / month** | **$59.99 / year** (~37% savings) |
| **Title** | FluencyAI Pro — Monthly | FluencyAI Pro — Annual |
| **Description** | Unlimited* daily AI speaking turns, Gemini 3 Flash Preview + Flash-Lite models, and extended 1,024-token coaching replies. Auto-renews monthly unless canceled in Microsoft account settings. | Best value: unlimited* daily AI speaking turns, Gemini 3 Flash Preview + Flash-Lite models, and extended 1,024-token coaching replies. Auto-renews annually unless canceled in Microsoft account settings. |

*(Partner Center auto-generates localized prices for all other markets; live prices are pulled automatically by `digitalGoodsService.getDetails()` inside the MSIX app.)*

---

## Free vs FluencyAI Pro Limits (Enforced Server-Side)

Enforced on `fluencyai-gateway.service` (`127.0.0.1:31416`) reading authoritative tier from `cosmowhisper-api` `GET /api/auth/me` (`fluency_entitlements` table, isolated from CosmoWhisper's `users.subscription_tier`):

| Limit | Guest (Offline) | Free (Signed-In) | FluencyAI Pro |
|---|---|---|---|
| Offline roleplays & phrasebook | Included | Included | Included |
| AI turns / minute | — | 12 | 30 |
| AI turns / day (UTC) | — | 30 | 1,000 (fair-use) |
| AI tokens / day (UTC) | — | 30,000 | 1,000,000 (fair-use) |
| Max tokens per reply | — | 512 | 1,024 |
| Allowed models | — | `gemini-flash-lite`, `gemini-flash-lite-latest` | All Free + `gemini-3-flash-preview` |

Global safety cap on gateway: `3,000` requests/day, `3,000,000` tokens/day.

> **Upstream model verification (2026-12-29 on `ra` FreeLLMAPI `127.0.0.1:3001`):** Only `gemini-flash-lite` (459ms–1.3s), `gemini-flash-lite-latest` (301–352ms), and `gemini-3-flash-preview` (635ms–2.5s) consistently returned clean HTTP 200 responses. `gemini-3.5-flash`, `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.7-flash`, `gemini-2.5-flash`, and `gemini-2.5-flash-lite` returned HTTP 503 ("No candidate model has a configured, usable provider key"); `gemini-flash-latest`, `gemini-flash`, `gemini-4-hydrogen`, and `gemini-3.8-flash` timed out (>20–35s) or were unstable. `auto` / `gpt-oss-*` returned reasoning traces inside `content` and are excluded from tutor responses.

---

## Server-Side Verification Secrets Required for Submission 2

In `/var/www/cosmowhisper/backend/.env` (never commit to git!), add Microsoft Entra ID credentials linked to your Partner Center account (for Microsoft Store Collections API `b2bLicensePreview`):

```env
MS_STORE_TENANT_ID=<your-entra-tenant-id>
MS_STORE_CLIENT_ID=<your-entra-app-client-id>
MS_STORE_CLIENT_SECRET=<your-entra-app-client-secret>
```

Until those 3 env vars are set, `POST /api/auth/fluency/entitlement/sync` **fails closed with HTTP `503`** so no client can spoof a Pro upgrade.

---

## Submission 2 Checklist
1. Verify Submission 1 (`FluencyAI` Free) is published in Partner Center.
2. Create and publish the two subscription add-ons above (`fluencyai_pro_monthly`, `fluencyai_pro_annual`).
3. Link an Entra ID app in Partner Center and set `MS_STORE_TENANT_ID`, `MS_STORE_CLIENT_ID`, `MS_STORE_CLIENT_SECRET` in `/var/www/cosmowhisper/backend/.env`, then `sudo pm2 restart cosmowhisper-api`.
4. Build the PWA with Store billing enabled:
   ```powershell
   $env:VITE_ENABLE_STORE_BILLING="true"
   npm run build
   Remove-Item Env:VITE_ENABLE_STORE_BILLING
   ```
   and deploy `dist/` to `/opt/eng-tutor/v1/dist` (and `v2`, `dist`, `/opt/fluencyai/dist`).
5. Package a new MSIX via PWABuilder with an **incremented version** (e.g. `1.1.0.0`).
6. Update Partner Center listing: declare *"Offers in-app purchases"*, note subscription prices and renewal terms, provide a reviewer account, and test checkout + Restore Purchases inside a Store sandbox/flight build.
7. Confirm `privacy.html` remains live at `https://api.cosmowhisper.com/tutor/privacy.html`.

---

## Microsoft Store Policy 11.16 — Live Generative AI Declaration

FluencyAI uses live generative AI (via `https://api.cosmowhisper.com/tutor/v1`, backed by server-side gateway rate limits and Google Gemini Flash models) for conversational English tutoring and feedback scoring.

- **Partner Center Declaration:** Declare **"Uses live generative AI"** / generative AI content in the store listing properties and description.
- **In-App Disclosure:** Subtle inline notice above AI conversation transcripts (`RoleplayStage` & `JamesTestAreaModal`): *"AI-generated tutor replies may occasionally be inaccurate. Tap Report on any response to flag issues."*
- **In-App Reporting Mechanism:** Every AI reply exposes an unobtrusive **Report** button (`Flag` icon, `aria-label="Report AI response"`) that opens a pre-filled report email to `louisdesouza@gmail.com` containing the persona, scenario, and flagged response snippet.
- **Content Safety:** Prompted strictly as a professional English tutor (no romantic/sexual AI companion behavior); user-supplied API keys optional; server-side gateway blocks abusive volumes via per-IP, per-user, and global daily quotas.
- **Prompt Handling SLA:** Publisher monitors `louisdesouza@gmail.com` and reviews reported AI outputs promptly.

---

## Privacy, Support & IARC Age Rating Guidance

- **Privacy Policy URL (live HTTP 200, literal email):** `https://api.cosmowhisper.com/tutor/privacy.html`
- **Support URL (live HTTP 200, literal email):** `https://cosmowhisper.com/support`
- **Direct Support / Report Email:** `louisdesouza@gmail.com`
- **Account Deletion (in-app):** `Profile → Delete account` (`DELETE /api/auth/me` removes `users`, `fluency_entitlements`, `usage_logs`, and `auth_codes` rows plus local storage).
- **IARC Age Rating Questionnaire:**
  - Category: **Education** / Reference & Utility (adult English learners).
  - Violence / Sexual Content / Gambling / Profanity / Substances: **None**.
  - Romantic / Sexual AI Companion: **No** (strictly language coaching).
  - User Interaction / Unfiltered Web / Live Generative AI: Answer **Yes** to AI-generated text interaction where asked; note that AI replies are constrained to educational English tutoring with an in-app **Report** button.
  - Expected rating: **Everyone / PEGI 3–7 / Teen** depending on regional live-AI interaction rules.

---

## Certification / Reviewer Notes (Copy-Paste for Partner Center)

### Submission 1 (Free — `VITE_ENABLE_STORE_BILLING` unset)
> **FluencyAI** is an AI-powered English speaking tutor. All in-app purchases and subscription UI are disabled in this Free release.
> - **Offline / Guest Mode:** Reviewers can immediately explore roleplay scenarios, phrasebooks, and onboarding without signing in or entering an API key.
> - **Live AI Tutoring:** Sign in (or create a free account via Profile) to access live AI speaking turns through our authenticated server gateway (30 free AI turns/day, `gemini-flash-lite` / `gemini-flash-lite-latest`). No credit card or API key is required.
> - **Microphone Fallback:** If a microphone is unavailable on the test machine, tap the keyboard icon in the roleplay bottom bar to type replies instead of speaking.
> - **AI Disclosure & Reporting (Policy 11.16):** AI-generated tutor replies are clearly labeled above the transcript, and every AI reply includes a **Report** button to flag inaccurate or inappropriate output directly to `louisdesouza@gmail.com`.
> - **Account Deletion & Privacy:** Users can permanently delete their account and data via **Profile → Delete account**. Privacy Policy: `https://api.cosmowhisper.com/tutor/privacy.html`. Support: `https://cosmowhisper.com/support` (`louisdesouza@gmail.com`).

### Submission 2 (Pro — `VITE_ENABLE_STORE_BILLING=true`)
> Includes everything in Submission 1 plus optional **FluencyAI Pro** subscriptions billed exclusively through the Microsoft Store Digital Goods API (`https://store.microsoft.com/billing`):
> - `fluencyai_pro_monthly` — £6.99/month UK ($7.99/month US), auto-renewing monthly.
> - `fluencyai_pro_annual` — £49.99/year UK ($59.99/year US), auto-renewing annually.
> - **No external checkout:** Zero Stripe/card forms appear in the app. All prices come dynamically from Microsoft Partner Center inside the MSIX package.
> - **Verification & Restore:** Entitlements are verified server-side via Microsoft Store Collections API (`b2bLicensePreview`). Use **Profile → Restore** or the **Restore Purchases** button inside the upgrade dialog to restore active subscriptions across Windows devices. Manage/cancel via `ms-windows-store://account/subscriptions`.
