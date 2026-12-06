# PROJECT STATE — Amar Taka

> Single source of truth for the engineering handoff.
> Last updated: **2026-12-06** · Module **5 / 5** · Progress **100%**

## 1. Identity
- **App:** Amar Taka (আমার টাকা) — Personal Income & Expense Manager
- **Developer:** TechSomadhan
- **Package:** `com.techsomadhan.amartaka`
- **Repository:** https://github.com/techwithrakibofficial/Amar-Taka
- **Version:** `1.0.0` (versionCode `1`), Min SDK 26 / Target SDK 37

## 2. Module Completion Status (100%)
- [x] **Module 1 (0% -> 20%):** Adaptive Taka (`৳`) icon (66% safe-zone), bilingual BN/EN Glassmorphism UI, Smart Visual Effects (`Full`/`Lite`/`Off`), CI/CD workflows.
- [x] **Module 2 (20% -> 45%):** BDT (`৳`) Ledger CRUD, custom categories, recurring rules, filters, offline persistence, animated charts, JSON/CSV backup import/export.
- [x] **Module 3 (45% -> 70%):** Guest-first offline mode + Supabase Guest-to-Account cloud sync, `ProfileScreen`, free 2FA (TOTP + recovery codes + Email OTP).
- [x] **Module 4 (70% -> 88%):** Built-in offline `BiometricPrompt` + salted SHA-256 4-digit PIN App Lock, Play-Store-safe opt-in `NotificationListenerService` + local regex `smsParser` + manual SMS paste parser.
- [x] **Module 5 (88% -> 100%):** Hybrid OTA manifest check + GitHub Releases API 3-day APK update lifecycle (`UpdateModal`, `installApkFromUrl` via `FileProvider`), complete `README.md`, `SECURITY.md`, `SETUP_GUIDE.md`, and green CI/CD APK verification.

## 3. Verification Summary
- `npm run lint` → 0 errors
- `npm run build` → clean TypeScript + Vite production bundle
- `vitest` → 12 test files, 77 unit & component tests passing
- `AndroidManifest.xml` → `android:allowBackup="false"`, zero `READ_SMS` / `RECEIVE_SMS`
