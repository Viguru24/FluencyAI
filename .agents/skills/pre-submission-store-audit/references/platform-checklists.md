# Platform Checklists & Verification Commands

Companion reference for `pre-submission-store-audit`.

---

## 1. Apple Mac App Store Specifics

| Check | Requirement / Key |
| :--- | :--- |
| Accepted Screenshots | 16:10 exact: **`2880×1800`** (recommended master), `2560×1600`, `1440×900`, or `1280×800`; **24-bit RGB PNG/JPEG, NO alpha channel**; 1–10 shots (6 recommended) |
| Sandbox | `ENABLE_APP_SANDBOX = YES`; zero `/usr/bin/tccutil`, `/usr/bin/killall`, privileged helpers, or out-of-container writes |
| Category | `INFOPLIST_KEY_LSApplicationCategoryType` (e.g., `public.app-category.productivity`) |
| Usage Strings | `NSMicrophoneUsageDescription`, `NSAppleEventsUsageDescription`, `NSSpeechRecognitionUsageDescription` (only if used) |
| Encryption | `ITSAppUsesNonExemptEncryption` (`NO` if standard OS TLS only; verify if custom AES-256 backup vault exists) |
| CI Signing | On ephemeral GitHub Actions runners (`macos-15`): **archive unsigned (`CODE_SIGNING_ALLOWED=NO`)**, sign at export with cloud-managed distribution cert via ASC API key |
| Subscriptions (Guideline 3.1.2(c)) | StoreKit 2 localized `displayPrice`, `Restore Purchases`, `Manage Subscription`, auto-renewal disclosure, **Privacy Policy**, **Support**, **Apple Standard EULA** links |
| Account Deletion (Guideline 5.1.1(v)) | Required if the app supports account creation; must delete account and data end-to-end |
| Live Submission Safety | Never commit to `main` or push `mac-v*` tags while a build is `Waiting for Review` |

---

## 2. Apple iOS / iPadOS App Store (and Mac Catalyst) Specifics

| Check | Requirement / Key |
| :--- | :--- |
| iPhone Screenshots | Exact pixels matching App Store Connect slots (e.g., 6.9": `1320×2868` / `1290×2796`; 6.5": `1284×2778` / `1242×2688`), 24-bit RGB no-alpha |
| iPad Screenshots | Required if universal/iPad supported (e.g., 13": `2064×2752` or 12.9": `2048×2732`), 24-bit RGB no-alpha |
| Privacy & Support URLs | Both live HTTP 200 in App Store Connect and reachable inside app (Settings / Paywall / Account) |
| IAP / Lifetime / Sub | StoreKit 2 only; live localized price; Restore Purchases always reachable; zero external payment links/unlock codes |
| Age Rating & Privacy Labels | Match actual content, AI chat, ads, tracking (`NSPrivacyTracking`), and `PrivacyInfo.xcprivacy` required-reason APIs |
| Encryption | `ITSAppUsesNonExemptEncryption` explicitly set in `Info.plist` |
| CI Signing | Archive unsigned on ephemeral `macos-15` runner, sign at export with ASC API key |

---

## 3. Microsoft Store (MSIX / PWA / Win32) Specifics

| Check | Requirement / Key |
| :--- | :--- |
| Manifest & Branding | App name, `DisplayName`, HTML `<title>`, `manifest.json` `name`/`short_name`, and icons unified across all live routes (301-redirect legacy routes) |
| Billing Policy (10.8) | Digital subscriptions/unlocks **must** use Microsoft Store (`Windows.Services.Store` / Digital Goods API in PWA/MSIX) — **NO Stripe/PayPal card forms** or simulated upgrade buttons in Store builds |
| Free vs Pro Isolation | If shipping Free first (Submission 1), gate Pro UI behind build flag (e.g., `VITE_ENABLE_STORE_BILLING=true`) and confirm server-side quota enforcement by entitlement tier |
| Privacy & Support URLs | Live HTTP 200; literal email; matches Partner Center listing and MSIX capabilities |
| Screenshots | 16:9 (`1366×768` min, `1920×1080` recommended) PNG/JPEG showing actual current app UI with clean (non-seeded) stats |
| Account Deletion | Required if accounts exist — verify UI + backend `DELETE` removes account and user data |
| Age Rating | Partner Center IARC questionnaire accurate (AI chat, user interaction, language, health info) |
| Partner Center Notes | Explicit certification notes (guest/free test steps, demo account if needed, Store add-on IDs for Submission 2) |

---

## 4. Safe Verification Snippets

### A. Forbidden UI / Sandbox / Copy Patterns (PowerShell 5.1)

```powershell
$targets = Get-ChildItem -Path '.\src','.\CosmoWhisper-Mac\CosmoWhisper\Views' -Recurse -Include '*.swift','*.ts','*.tsx' -ErrorAction SilentlyContinue
$pattern = 'tccutil|killall|PowerShell|Enterprise Unlock|10810|TODO|FIXME|lorem ipsum|Cosmo Whisperer|Louis de Souza|Groq|Llama|Mixtral|stripe\.com|sk_live_|pk_live_'
$targets | Select-String -Pattern $pattern -CaseSensitive:$false |
    ForEach-Object { "$($_.Path):$($_.LineNumber): MATCH [$($_.Matches[0].Value)]" }
```

### B. Safe Secrets Scan (Prints `file:line` & Pattern Name Only — NEVER Prints Values)

```powershell
$secretPatterns = @(
    @{ Name = 'OpenAI/Groq-style key'; Regex = '(sk|gsk)_[A-Za-z0-9_-]{16,}' },
    @{ Name = 'AWS Access Key';        Regex = 'AKIA[0-9A-Z]{16}' },
    @{ Name = 'Private Key Block';     Regex = 'BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY' },
    @{ Name = 'Hardcoded Bearer';      Regex = 'Bearer\s+[A-Za-z0-9._-]{24,}' },
    @{ Name = 'Apple Password Key';    Regex = 'APPLE_APP_SPECIFIC_PASSWORD\s*[:=]\s*["''][^$]' }
)
$files = Get-ChildItem -Recurse -File -Exclude '*.png','*.jpg','*.icns','*.pdf','*.woff*' |
    Where-Object { $_.FullName -notmatch '\\(\.git|node_modules|build|DerivedData)\\' }
foreach ($rule in $secretPatterns) {
    $files | Select-String -Pattern $rule.Regex -CaseSensitive:$false |
        ForEach-Object { "SECRET_HIT [$($rule.Name)] $($_.Path):$($_.LineNumber)" }
}
```

### C. Live Privacy & Support URL Check (PowerShell 5.1)

```powershell
foreach ($url in @('https://cosmowhisper.com/privacy-mac','https://cosmowhisper.com/support')) {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 15
    $hasEmailObfuscation = $r.Content -match 'email-protection|__cf_email__'
    Write-Output "HTTP $($r.StatusCode) | $($r.Content.Length) bytes | cf_email_obfuscated=$hasEmailObfuscation | $url"
}
```

### D. Verify Mac Screenshot Dimensions & No-Alpha RGB (Python + Pillow)

```python
import glob, sys
from PIL import Image, ImageStat

expected = (2880, 1800)  # Or (2560, 1600) / (1440, 900) / (1280, 800)
for path in sorted(glob.glob(f"{sys.argv[1]}/*.png")):
    with Image.open(path) as im:
        ok = im.size == expected and im.mode == "RGB" and max(ImageStat.Stat(im).stddev) > 5
        print(f"{'PASS' if ok else 'FAIL'}  {path}  {im.size[0]}x{im.size[1]}  mode={im.mode}")
```
