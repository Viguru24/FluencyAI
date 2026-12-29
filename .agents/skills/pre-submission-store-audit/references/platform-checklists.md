# Platform Checklists, Templates & Verification Commands

**Date Checked:** `2026-12-29`  
Companion reference for `pre-submission-store-audit`.

---

## 1. Apple Mac App Store Specifics

| Check | Requirement / Key | Source |
| :--- | :--- | :--- |
| Accepted Screenshots | 16:10 exact: **`2880×1800`** (recommended master), `2560×1600`, `1440×900`, or `1280×800`; **24-bit RGB PNG/JPEG, NO alpha channel**; 1–10 shots (6 recommended) | [Screenshot Specs](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) |
| Sandbox (2.4.5) | `ENABLE_APP_SANDBOX = YES`; zero `/usr/bin/tccutil`, `/usr/bin/killall`, privileged helpers, or out-of-container writes | [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| Category | `INFOPLIST_KEY_LSApplicationCategoryType` (e.g., `public.app-category.productivity`) | App Store Connect |
| Privacy Manifest | `PrivacyInfo.xcprivacy` in app Resources declaring `NSPrivacyAccessedAPICategoryUserDefaults` (`CA92.1`), etc. | [Privacy Manifest Files](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files) |
| Encryption | `INFOPLIST_KEY_ITSAppUsesNonExemptEncryption` explicitly set in `project.pbxproj` / `Info.plist` (not only local scripts skipped on CI!) | [Export Regulations](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations) |
| CI Signing | Ephemeral `macos-15` runners: **archive unsigned (`CODE_SIGNING_ALLOWED=NO`)**, ad-hoc sign, and **sign at export** with cloud-managed distribution cert via ASC API key | Apple Distribution |
| Subscriptions (3.1.2) | Min 7-day duration, cross-device access, StoreKit 2 localized `displayPrice`, `Restore Purchases`, `Manage Subscription`, auto-renewal disclosure, **Privacy Policy**, **Support**, **Apple Standard EULA** links | [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| AI Disclosure (1.2 / 5.1.2(i)) | Filtering, **Report/Flag** UI, blocking, support contact, explicit consent enforced before third-party AI calls; 18+ if romantic/sexual AI companion | [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| Accessibility Labels | VoiceOver, Voice Control, Larger Text (Dynamic Type ≥200%), Sufficient Contrast, Keyboard Navigation, Reduced Motion — declare only what works across core flows | [Accessibility Labels](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels/) |
| EU DSA Trader Status | Complete Trader / Non-Trader verification in App Store Connect to remain available in 27 EU territories | [EU DSA Requirements](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/) |
| Live Review Safety | Never commit to `main` or push `mac-v*` tags while a build is `Waiting for Review` | Release Hygiene |

---

## 2. Apple iOS / iPadOS App Store (and Mac Catalyst) Specifics

| Check | Requirement / Key | Source |
| :--- | :--- | :--- |
| iPhone Screenshots | Dynamic Island medium (`1206×2622` or `1179×2556`) / Pro Max (`1320×2868` or `1290×2796`), RGB/Display P3, **NO alpha channel**, 1–10 shots | [Screenshot Specs](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) |
| iPad Screenshots | Required when `TARGETED_DEVICE_FAMILY` includes `2` (13": `2064×2752` or `2048×2732`), **NO alpha channel** | [Screenshot Specs](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) |
| Account Deletion (5.1.1(v)) | Required if account creation exists — in-app initiation deleting account + personal data | [Account Deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/) |
| Sign in with Apple (4.8) | Required if third-party/social login is offered | [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| Hidden Features (2.5.19) | Zero dormant/hidden features, PIN unlocks, or review-bypass switches | [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| Medical / Wellness (1.4.1) | Non-medical disclaimer required; avoid unverified acute-emergency or disease-cure claims | [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| Mac Catalyst / iPad-on-Mac | If shipping iOS app on Mac, verify window resizing, pointer/keyboard interaction, and note "Designed for iPad" vs Mac Catalyst binary | App Store Connect |
| Age Ratings & Assurance | Complete updated descriptors (Shared Location, Dating, 18+ AI companion, Declared Age Range / PermissionKit where required) | [Age Ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/) |

---

## 3. Microsoft Store (MSIX / PWA / Win32) Specifics

| Check | Requirement / Key | Source |
| :--- | :--- | :--- |
| Policies 10.1–10.5 | Distinct value, accurate listing, security, **fully testable (10.3)**, stable/responsive (10.4), privacy policy + opt-in consent (10.5) | [Store Policies](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) |
| Billing (10.8 / 10.8.1) | Digital goods/subs **must** use Microsoft Store APIs (`Windows.Services.Store` / **Digital Goods API** for PWAs) — NO Stripe/PayPal web card forms in Store builds | [Digital Goods API](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/digital-goods-api) |
| Live Generative AI (11.16) | Disclose in metadata & Partner Center; enforce content policy; **in-app report button**; act on reports promptly | [Store Policies](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) |
| Screenshots (Desktop) | **`.png` ONLY**, max **50 MB**, **`1366×768` min to `3840×2160` max**, 1–10 shots (4+ recommended), captions ≤200 chars, **key UI in top two-thirds** | [MSIX Submission](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/create-app-submission) |
| Packaging & WACK | Test MSIX on clean VM with Windows App Certification Kit; manifest Publisher/Package Identity matches Partner Center; PWA verified HTTPS + `manifest.json` | [Publish PWA](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/microsoft-store) |
| Age Rating (IARC) | Complete IARC questionnaire in Partner Center for unified global ratings | [Age Ratings (IARC)](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/age-ratings) |
| Accessibility | Test keyboard-only navigation & Windows Narrator; check Partner Center declaration accurately | [Submission Checklist](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/create-app-submission) |
| Privacy & Support | Valid HTTPS 200 Privacy Policy (required for Win32/MSIX & personal data) + Support URL/email; check literal email rendering | [Store Policies](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) |

---

## 4. Minimal Apple `PrivacyInfo.xcprivacy` Template

Use when an app stores preferences via `UserDefaults`, performs no tracking, and collects no linked personal data (adjust `NSPrivacyCollectedDataTypes` & `NSPrivacyAccessedAPITypes` if SDKs or cloud telemetry are added):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>NSPrivacyTracking</key>
    <false/>
    <key>NSPrivacyTrackingDomains</key>
    <array/>
    <key>NSPrivacyCollectedDataTypes</key>
    <array/>
    <key>NSPrivacyAccessedAPITypes</key>
    <array>
        <dict>
            <key>NSPrivacyAccessedAPIType</key>
            <string>NSPrivacyAccessedAPICategoryUserDefaults</string>
            <key>NSPrivacyAccessedAPITypeReasons</key>
            <array>
                <string>CA92.1</string>
            </array>
        </dict>
    </array>
</dict>
</plist>
```

---

## 5. Safe Verification Snippets

### A. Forbidden UI / Sandbox / Copy / Medical-Claim Patterns (PowerShell 5.1)

```powershell
$targets = Get-ChildItem -Recurse -Include '*.swift','*.ts','*.tsx' -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch '\\(\.git|node_modules|build|DerivedData)\\' }
$pattern = 'tccutil|killall|PowerShell|Enterprise Unlock|10810|GEMINI_API_KEY|Secrets panel|TODO|FIXME|lorem ipsum|Cosmo Whisperer|Louis de Souza|Groq|Llama|Mixtral|stripe\.com|sk_live_|pk_live_'
$targets | Select-String -Pattern $pattern -CaseSensitive:$false |
    ForEach-Object { "$($_.Path):$($_.LineNumber): MATCH [$($_.Matches[0].Value)]" }
```

### B. Safe Secrets Scan (Prints `file:line` & Rule Name Only — NEVER Prints Values)

```powershell
$secretPatterns = @(
    @{ Name = 'Google/Gemini Key';     Regex = 'AIza[0-9A-Za-z_-]{20,}' },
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
foreach ($url in @('https://cosmowhisper.com/privacy','https://cosmowhisper.com/privacy-mac','https://cosmowhisper.com/support')) {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 15
    $cfObf = $r.Content -match 'email-protection|__cf_email__'
    Write-Output "HTTP $($r.StatusCode) | $($r.Content.Length) bytes | cf_email_obfuscated=$cfObf | $url"
}
```

### D. Verify Apple Screenshot Dimensions & No-Alpha RGB (Python + Pillow)

```python
import glob, sys
from PIL import Image, ImageStat

expected = (2880, 1800)  # Adjust for iPhone/iPad/Mac slot
for path in sorted(glob.glob(f"{sys.argv[1]}/*.png")):
    with Image.open(path) as im:
        ok = im.size == expected and im.mode == "RGB" and max(ImageStat.Stat(im).stddev) > 5
        print(f"{'PASS' if ok else 'FAIL'}  {path}  {im.size[0]}x{im.size[1]}  mode={im.mode}")
```
