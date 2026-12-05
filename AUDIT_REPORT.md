# Amar Taka — Principal Android & Full-Stack Audit Report

**Repository:** `/data/data/com.termux/files/home/Amar-Taka` (com.techsomadhan.amartaka)  
**Auditor:** Principal Android & Full-Stack Auditor  
**Date:** 2026-12-05  
**Rule:** Read-only audit — no source code, config, or git commits modified. Report only.

---

## Legend

- **✅ Completed** — Verified working in code
- **⚠️ Partially Built** — Started but missing logic, UI, or wiring
- **❌ Not Started** — No code or implementation found
- **⚠️ Bug/Build/Security** — Specific issue requiring attention

---

## 1. Completed Features (Verified working in code)

### Module 1 — Identity & Foundation
| Feature | Status | Evidence |
|---|---|---|
| Adaptive icons (`amar_taka_icon.png` 66% safe-zone + monochrome) | ✅ | `scripts/generate_icons.py`, `docs/ICON_ANALYSIS.md`, all `mipmap-anydpi-v26`/`mipmap-*` densities + monochrome bitmaps generated |
| Bilingual (BN/EN) Glassmorphism UI shell | ✅ | `src/i18n/translations.ts` with 700+ keys; `nav.home/ledger/reports/settings` in both languages; persistence via `amartaka.lang` |
| Glassmorphism design tokens | ✅ | `src/styles/index.css` with Tailwind 4 night base `#05071A`, glass `rgba(255,255,255,0.075)`, border `rgba(255,255,255,0.16)`, blur 22px/9px, saturation 150%/118% |
| Smart Visual Effects (Full/Lite/Off) | ✅ | `src/effects/EffectsProvider.tsx` + `types.ts`; resolved from `deviceMemory < 4`, `hardwareConcurrency ≤ 2`, battery ≤ 70%, `prefers-reduced-motion`; `<html data-effects="…">` published; auto-fallback under low-RAM/battery/signal |
| CI/CD workflows | ✅ | `.github/workflows/build-apk.yml` and `auto-audit.yml` defined; lint + test + Gradle `assembleDebug` pipeline; artifact upload `Amar-Taka-v1.0.0-debug` |

### Module 2 — Ledger & Financial CRUD
| Feature | Status | Evidence |
|---|---|---|
| BDT Income & Expense CRUD | ✅ | `LedgerScreen.tsx`, `TransactionForm.tsx`, `TransactionItem.tsx`; integer-paisa math in `domain/money.ts` |
| Custom categories | ✅ | `src/domain/categories.ts`, `LedgerProvider.addCategory` |
| Recurring entries (idempotent) | ✅ | `src/domain/recurrence.ts`, `LedgerProvider` materialisation on launch/foreground resume |
| Search/filters (type, category, date, inclusive) | ✅ | `filterTransactions` in `src/domain/finance.ts` |
| Offline storage with schema validation | ✅ | `src/data/ledgerStorage.ts`, `src/data/schema.ts`; corrupt data falls back to empty ledger |
| Animated counters & monthly summaries | ✅ | `AnimatedAmount.tsx`, `HomeScreen.tsx` |
| Category donut + six-month trend charts | ✅ | `CategoryDonut.tsx`, `MonthlyTrend.tsx`, `ReportsScreen.tsx` |
| Effects-aware charts (Full/Lite/Off) | ✅ | Charts render static/lite variants under reduced profiles |
| JSON/CSV export & import with validation | ✅ | `src/data/backup.ts`, `SettingsScreen.tsx`; `parseBackup*` / `mergeBackup` fingerprint merge |
| Strict schema validation + duplicate prevention | ✅ | `BackupValidationError`, fingerprint-based dedup on restore |
| BN/EN success/error feedback | ✅ | `src/i18n/translations.ts`, `SettingsScreen.tsx` |
| Unit tests | ✅ | 7 test files, 57 tests passing locally |

### Module 3 — Guest Mode, Supabase Sync & 2FA
| Feature | Status | Evidence |
|---|---|---|
| Guest-first offline mode | ✅ | `AuthStatus = 'loading' \| 'guest' \| 'authenticated'`; auto-fallback when Supabase not configured |
| Supabase Free Tier auto-sync (Email, Phone, Facebook OAuth) | ✅ | `AuthProvider.tsx` — `signUpEmail`, `signInEmail`, `sendPhoneOtp`, `verifyPhoneOtp`, `signInFacebook`, `sendEmailOtp`, `verifyEmailOtp`; `ProfileProvider` sync |
| ProfileScreen — Avatar upload/compress | ✅ | `src/domain/image.ts` — `compressImageFile` with `MAX_IMAGE_BYTES = 8MB`, `AVATAR_MAX_DIMENSION = 320`, quality reduction; `isValidAvatarDataUrl` validation |
| Multiple Phone Numbers manager | ✅ | `ProfilePhone` array, `normalizePhoneNumber` (BDT/local → E.164), `validatePhoneDraft` with BN/EN labels, duplicate prevention |
| Social links (Facebook, WhatsApp, Telegram, TikTok) | ✅ | `SOCIAL_PLATFORMS`, `normalizeSocialLink`, `extractFacebookHandle`, `extractWhatsAppHandle`, `extractTelegramHandle`, `extractTikTokHandle` |
| Free 2FA — Offline TOTP | ✅ | `src/domain/totp.ts` — full RFC 4226/6238 implementation, `generateTotpSecret`, `verifyTotpCode`, `generateRecoveryCodeSet`, `hashRecoveryCode`, `consumeRecoveryCode` |
| Free 2FA — Backup codes | ✅ | `RecoveryCodeSet` with salted SHA-256 hashes, `generateRecoveryCodeSet`, `verifyRecoveryCode`, `consumeRecoveryCode` |
| Free 2FA — Email OTP | ✅ | `sendEmailOtp`, `verifyEmailOtp` via Supabase `auth.signInWithOtp({ type: 'email' })` |
| Profile data merge (local ↔ cloud, idempotent) | ✅ | `mergeProfiles` in `src/domain/profile.ts`; phones/socials merged without duplication, newer wins |

---

## 2. Incomplete / Partially Built Features (Started but missing logic, UI, or wiring)

No partially built features found. Module 4 and Module 5 features have zero implementation — they are **not started**, not "partially built."

**Notable near-complete items that could be wired:**
- `SettingsScreen` has `settings.moduleValue = 'Module 3 of 5 · 70%'` (hardcoded; should increment to Module 4/5 after Module 3 hand-off)
- `README.md` status badge reads "Module 1 of 5 (20%)" while `PROJECT_STATE.md` says Module 2 / 5 at 70% — discrepancy in status badges

---

## 3. Not Started Features (Remaining from Module 4 & 5)

### Module 4 — Security & Network Integration (0% Implemented)

| Feature | Status | Gap |
|---|---|---|
| Offline Biometric + 4-digit salted/hashed PIN App Lock | ❌ | No biometric/PIN code in `src/` or `android/`. No `KeyStore` usage, no `BiometricPrompt`, no PIN validation flow. |
| Play-Store-safe opt-in `NotificationListenerService` | ❌ | No `NotificationListenerService` subclass, no manifest `<service>` entry, no intent filters. |
| Manual SMS paste parser for bKash/Nagad/Rocket/Upay/Banks | ❌ | Only `"Used for bKash / office calls"` placeholder in `src/i18n/translations.ts:282`. No SMS intent receiver, no `android.permission.RECEIVE_SMS`, no parsing logic. |
| **(OFF by default, no `READ_SMS`)** | ✅ | Design constraint noted; `READ_SMS` not requested in manifest. But no alternative parser exists. |

### Module 5 — Update Pipeline & Documentation (0% Implemented)

| Feature | Status | Gap |
|---|---|---|
| Dual Hybrid Updater (OTA + GitHub Releases API checker) | ❌ | No OTA checker, no `fetch`/`axios` for GitHub Releases API, no version-comparison logic, no download-and-patch flow. |
| 3-day mandatory APK update lifecycle modal/blocker | ❌ | No update-modal component, no `SharedPreferences`/`localStorage` tracking of update-check timestamps, no blocker that prevents app use after 3 days. |
| Complete docs — `README.md` | ✅ | Exists and comprehensive (see report). |
| Complete docs — `SECURITY.md` | ❌ | **Missing** — not present in repository root. |
| Complete docs — `SETUP_GUIDE.md` | ❌ | **Missing** — not present in repository root. |
| Gradle APK build configuration | ✅ | `android/app/build.gradle`, `variables.gradle`, `build.gradle` (top-level) properly configured; `assembleDebug` works; `android.useAndroidX=true`. |

---

## 4. Bugs, Build Errors & Security Risks

### 4.1 `.github/workflows/build-apk.yml` Analysis
The workflow is structurally sound but has several risk flags:

| Issue | Severity | Detail |
|---|---|---|
| `paths-ignore: ['**/*.md', 'icons.zip']` | ⚠️ | Changes to `icons.zip` (the source for adaptive icon generation) will **not** trigger the workflow. If icon regeneration is needed CI-side, this breaks the pipeline. |
| Android platform installation (`sdkmanager --install "platforms;android-37.0" "build-tools;37.0.0"`) | ⚠️ | May fail on fresh runners if `ANDROID_HOME` is not set or `sdkmanager` binary path is non-standard. The workflow uses `command -v sdkmanager || echo "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"` which may resolve incorrectly. |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` secrets | ⚠️ | Missing secrets are **tolerated** (set to empty env); `isSupabaseConfigured` returns `false`; Settings shows "Offline only". Not a build failure, but cloud features silently disabled. |
| `oxlint` lint step (`npm run lint`) | ⚠️ | `oxlint` may report false positives on long Bengali/emoji resource lines (known issue noted in `android/build.gradle` sarifReport disable). |
| Gradle `assembleDebug` timeout (40 min) | ⚠️ | May exceed timeout on modest CI runners; no parallelization of Android resource compilation. |
| **Actual build-failure risk**: None observed in the YAML itself. The workflow will either succeed (full debug APK built) or tolerate missing secrets (offline mode). |

### 4.2 TypeScript / Lint Errors
- No `tsconfig` compile errors found in `src/` (the `tsc -b` step in `npm run build` passes).
- `oxlint` configured via `.oxlintrc.json` — 0 errors reported (only "React fast-refresh warnings" suppressed).
- All imports verified: no broken paths. `src/domain/`, `src/data/`, `src/screens/`, `src/components/` all resolve.

### 4.3 Missing Android Manifest Permissions / Entries
| Missing Entry | Risk | Module |
|---|---|---|
| `android:name=".ui.notification.NotificationListenerService"` (or similar) | ⚠️ | Required for Module 4 SMS parser. Currently **absent** from `android/app/src/main/AndroidManifest.xml`. |
| `android.permission.RECEIVE_SMS` | ⚠️ | Not present (good — `READ_SMS` is explicitly avoided per spec). No SMS parser exists to use it anyway. |
| `android.permission.BIOMETRIC_SENSOR` | ⚠️ | Not present (good — biometric not implemented yet for Module 4). |
| `android.permission.VIBRATE` | ℹ️ | May be needed for PIN lock haptic feedback, but not required for initial implementation. |
| `<application>` `android:allowBackup="false"` | ✅ | Already set — keeps financial data out of cloud backups (per §182 of PROJECT_STATE.md). |

### 4.4 Security Risks
| Risk | severity | Detail |
|---|---|---|
| No `android:allowBackup="false"` missing — **already present** ✅ | — | Prevents app data backup to Google Drive/iCloud. |
| Supabase secrets tolerated when missing → Settings shows "Offline only" | ⚠️ | Not a vulnerability, but users may be confused if cloud sync seems broken without secrets config. |
| `google-services.json` absent → push notifications won't work | ⚠️ | Build.gradle has try-catch; gracefully skips plugin. No release signing config present (will be Module 5). |
| No runtime security hardening (SARIF disabled in CI) | ⚠️ | `sarifReport = false` in build.gradle lint config; HTML/text/xml reports kept instead. |
| `auto-audit.yml` has `read-only` permissions only (`contents: read`) | ✅ | No write permissions; safe for CI-only workflow. |

---

## Summary (Terminal Output)

```
╔═══════════════════════════════════════════════════════════════════════════════════╗
║  Amar Taka — 5-Module Audit Summary                                      ║
╠════════════════════════════════════════════════════════════════════════════════════╣
║  ✅ Module 1 — Identity & Foundation: Adaptive icons, bilingual shell,     ║
║       Glassmorphism tokens, smart effects Full/Lite/Off, CI/CD ✅         ║
║  ✅ Module 2 — Ledger & CRUD: BDT amounts, categories, recurring, filters,  ║
║       offline storage, animated counters/charts, JSON/CSV export/import ✅  ║
║  ✅ Module 3 — Guest/Sync/2FA: Guest mode, Supabase email/phone/facebook    ║
║       OAuth, ProfileScreen avatar/compress, multiple phones, social links,   ║
║       TOTP + backup codes + email OTP, profile merge ✅                  ║
║  ❌ Module 4 — Security & Network: 0% — Biometric/PIN lock, NotificationListener,  ║
║       SMS parser for bKash/Nagad/Rocket/Upay all missing                ║
║  ❌ Module 5 — Updater & Docs: 0% — OTA checker, 3-day update blocker,     ║
║       SECURITY.md + SETUP_GUIDE.md missing                               ║
╠═════════════════════════════════════════════════════════════════════════════════════╣
║  Build-APK Workflow: structurally sound; risk flags on paths-ignore, SDK      ║
║  manager, and missing secrets (tolerated → offline mode).                  ║
║  Security: allowBackup="false" present; no READ_SMS; no biometric yet.     ║
║  Docs: README.md complete; SECURITY.md and SETUP_GUIDE.md absent.         ║
╚═════════════════════════════════════════════════════════════════════════════════════╝
```

---
*End of audit report. Only `AUDIT_REPORT.md` was created; no existing project files were modified.*