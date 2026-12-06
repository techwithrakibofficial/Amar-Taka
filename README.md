# Amar Taka (আমার টাকা)

**Personal Income & Expense Manager** by **TechSomadhan** (`com.techsomadhan.amartaka`).

## Key Features
- **Bilingual Glassmorphism UI:** Full Bengali (`বাংলা`) & English parity with `BDT (৳)` formatting and Smart Visual Effects controller (`Full`, `Lite`, `Off` with automatic low-RAM/battery-saver fallback).
- **Offline-First Financial Ledger:** Full income/expense CRUD, custom categories, recurring rules, search/date filters, animated charts, and schema-validated JSON/CSV backup export & import.
- **Guest-First + Cloud Sync:** Works offline as Guest; optional Email, Phone, and Facebook OAuth sync via Supabase Free Tier with automatic Guest-to-Account deduplicated merge, multi-number profile directory, and free 2FA (Offline TOTP + recovery codes + Email OTP).
- **Built-in App Lock:** Offline native Android `BiometricPrompt` + 4-digit salted SHA-256 PIN lock with 30-second brute-force lockout and configurable auto-lock timeout.
- **Play-Store-Safe Financial Alert Tracker:** Opt-in local Android `NotificationListenerService` + manual SMS paste parser for bKash, Nagad, Rocket, Upay, and BD banks (100% on-device regex, OFF by default, zero `READ_SMS`).
- **Dual Hybrid Updater:** Silent background OTA manifest check + cold-launch GitHub Releases API 3-day APK update lifecycle (Days 1-2 skippable in-app APK installer, Day 3 Bengali warning, 72h+ mandatory update blocker).

## Tech Stack
- Capacitor 9, React 19, TypeScript 6, Vite 8, Tailwind CSS 4, Framer Motion 14, Vitest 5, Supabase Free Tier, Android SDK 37 / JDK 21.

## Repository & Releases
- Repository: https://github.com/techwithrakibofficial/Amar-Taka
- Releases API: https://api.github.com/repos/techwithrakibofficial/Amar-Taka/releases/latest
