# Amar Taka (আমার টাকা) — A-to-Z Master Execution Roadmap & Checkable Tracker

**App Name:** Amar Taka (আমার টাকা)  
**Tagline:** Personal Income & Expense Manager  
**Developer:** TechSomadhan  
**Android Package:** `com.techsomadhan.amartaka`  
**GitHub Repository:** `https://github.com/techwithrakibofficial/Amar-Taka`  
**Currency & Language:** BDT (`৳`) default | Bilingual (Bengali + English)  

> **How to Mark Completed Tasks:**  
> - If uploaded to GitHub, simply tap/click the checkbox (`- [ ]`) on mobile or desktop to check it off (`- [x]`).  
> - If editing in a text/markdown editor, replace `[ ]` with `[x]` (e.g., `- [x] Task completed`).

---

## Overall Progress Tracker
- [ ] **Phase 0:** GitHub Repo, Collaborator & Free Tools Setup (`0%`)
- [ ] **Phase 1:** Foundation, App Icon ZIP Analysis, Smart Visual Effects & Automated APK CI/CD (`0% -> 20%`)
- [ ] **Phase 2:** Glassmorphism UI, Monthly Income/Expense Ledger (`৳`), Charts & JSON/CSV Backup (`20% -> 45%`)
- [ ] **Phase 3:** Guest-to-Account Auto-Sync (Supabase Free), Multi-Login, Profile, Multi-Phone/Social Links & 2FA (`45% -> 70%`)
- [ ] **Phase 4:** Built-in Biometric/PIN App Lock & Play-Store-Safe bKash/Nagad Notification Parser (`70% -> 88%`)
- [ ] **Phase 5:** Silent OTA + 3-Day Mandatory APK Updater, Final Claude Audit & v1.0.0 Release (`88% -> 100%`)

---

## PHASE 0: Pre-Flight & Free Infrastructure Setup (Manual One-Time Steps)

### 0.1 GitHub Repository & Collaborator Access
- [ ] Verify repository is public (for 100% unlimited free GitHub Actions minutes): `https://github.com/techwithrakibofficial/Amar-Taka`
- [ ] Add secondary GitHub account as Collaborator (for PR approval/backup access):  
  Direct Link: `https://github.com/techwithrakibofficial/Amar-Taka/settings/access`
- [ ] Accept invitation from secondary account:  
  Direct Link: `https://github.com/techwithrakibofficial/Amar-Taka/invitations`

### 0.2 Least-Privilege GitHub Token (For AI Agents if Needed)
- [ ] Create a Fine-Grained Personal Access Token (scoped ONLY to `Amar-Taka` with `Contents: Read & Write` and `Workflows: Read & Write`):  
  Direct Link: `https://github.com/settings/personal-access-tokens/new`
- [ ] Never paste this token inside public chat or hardcode it in source files.

### 0.3 Free Backend & App Icon Preparation
- [ ] Create a 100% free project on Supabase (`https://supabase.com/dashboard`) for optional cloud sync, profile storage, and 2FA auth.
- [ ] Prepare your 2 candidate app icons inside a single ZIP file named `icons.zip` (recommended `1024x1024` PNGs).

---

## PHASE 1: Foundation, App Icon ZIP Analysis & Automated APK CI/CD (`0% -> 20%`)

### 1.1 Zero-Quota Bootstrap (Recommended First Step)
- [ ] Upload `icons.zip` directly to the root of `https://github.com/techwithrakibofficial/Amar-Taka`.
- [ ] Connect `techwithrakibofficial/Amar-Taka` to **Google Jules** (`https://jules.google.com`) or **co.new** (`https://co.new`) — both offer generous free limits and direct GitHub repo execution.
- [ ] Paste the **Module 1 Prompt** below into your chosen AI agent and attach `icons.zip` if asked.

### 1.2 Exact Prompt to Paste for Phase 1
```text
Role: Principal Android Architect, DevOps Automation Lead & UI Motion Specialist.
Project: Amar Taka (আমার টাকা) | Package: com.techsomadhan.amartaka | Repo: https://github.com/techwithrakibofficial/Amar-Taka.git | Developer: TechSomadhan.

STEP 1 — PRE-FLIGHT CHECK (STOP & WAIT FOR "DONE"):
Inspect `techwithrakibofficial/Amar-Taka` and verify access to `icons.zip`. List ONLY missing repository permissions or prerequisites (never ask for passwords/tokens in chat). Stop and wait for my exact reply: DONE.

STEP 2 — STRICT SILENT EXECUTION AFTER "DONE":
1. Analyze both candidate icons in `icons.zip`, select the highest-contrast icon suited for dark Glassmorphism UI, calculate Android Adaptive Icon safe-zone scaling (66% foreground safe zone), and generate all `mipmap-*` & `mipmap-anydpi-v26` XML assets.
2. Initialize Capacitor + React + TypeScript + Vite + Tailwind CSS + Framer Motion for package `com.techsomadhan.amartaka` with Bengali (বাংলা) & English UI support and BDT (`৳`) default currency.
3. Build central Smart Visual Effects Controller (`Full`, `Lite`, `Off`) with automatic `Lite` fallback on low-RAM/older Android devices and Android Battery Saver, respecting `prefers-reduced-motion`.
4. Configure `.github/workflows/build-apk.yml` with unit tests and automated Android APK compilation (`app-debug.apk` uploaded as artifact).
5. Commit and push atomically, maintain `PROJECT_STATE.md`, verify green GitHub Actions CI, and stay silent until 100% of Module 1 (`0% -> 20%`) passes CI.
6. End with `Completed: 20% | Remaining: 80%` and a self-contained handoff prompt for Module 2.
```

### 1.3 Phase 1 Acceptance Checklist
- [ ] `icons.zip` analyzed and best icon applied across all `mipmap-*` folders without edge clipping.
- [ ] `PROJECT_STATE.md` and `ARCHITECTURE.md` created in repo.
- [ ] GitHub Actions workflow `.github/workflows/build-apk.yml` passed with green checkmark (`✓`).
- [ ] First test APK downloaded from GitHub Actions Artifacts and verified on Android phone.

---

## PHASE 2: Core Glassmorphism UI, Income/Expense Ledger & Backup (`20% -> 45%`)

### 2.1 Implementation Checklist
- [ ] Frosted Glassmorphism cards, subtle luminous borders, ambient gradient backdrop, and animated balance counters.
- [ ] Monthly Income & Expense CRUD (`৳` BDT), custom categories, recurring transactions, and search/filter.
- [ ] Interactive monthly summary dashboard & animated category breakdown charts.
- [ ] 100% offline local storage (IndexedDB/SQLite) + 1-click JSON & CSV export/import backup with schema validation.
- [ ] Unit tests for all financial math and JSON/CSV backup integrity running in GitHub Actions.

### 2.2 Exact Prompt to Paste for Phase 2 (After Phase 1 is Green)
```text
STEP 0 — MANDATORY PREVIOUS MODULE AUDIT:
Audit `techwithrakibofficial/Amar-Taka` commits, `PROJECT_STATE.md`, existing files, and the latest GitHub Actions run. Fix any regressions first and confirm clean green CI before starting Module 2.

PRE-FLIGHT CHECK (STOP & WAIT FOR "DONE"):
List any missing dependencies for Module 2 (`20% -> 45%`) and wait for my reply: DONE.

EXECUTION (STRICT SILENCE AFTER "DONE"):
Implement Module 2 (`20% -> 45%`):
1. Complete Glassmorphism + Motion Graphics UI (respecting Full/Lite/Off Smart Visual Effects levels).
2. Full Monthly Income & Expense tracker (`৳` BDT), custom categories, search/filter, and animated analytics charts.
3. Offline persistent storage + validated JSON/CSV export & import backup.
4. Unit tests for currency calculations and backup/restore executed in `.github/workflows/build-apk.yml`.
Push each sub-task, verify green CI, update `PROJECT_STATE.md`, and output `Completed: 45% | Remaining: 55%` with Module 3's handoff prompt.
```

---

## PHASE 3: Guest-to-Account Auto-Sync, Profile, Social Directory & 2FA (`45% -> 70%`)

### 3.1 Implementation Checklist
- [ ] **Full Guest Mode:** Users can use 100% of core features without creating an account.
- [ ] **Multi-Method Auth:** Optional Email, Phone Number, and Facebook OAuth login via Supabase Free Tier.
- [ ] **Seamless Guest-to-Account Auto-Sync:** Logging in or signing up automatically merges all local offline transactions/categories into the user's cloud account with zero data loss or duplicates; online edits auto-sync silently in background.
- [ ] **Rich Profile & Contact Directory:**
  - [ ] Upload, compress, and sync Profile Picture.
  - [ ] Add multiple phone numbers (Personal, bKash, Nagad, Office) with per-number usage labels/notes and quick-copy/call actions.
  - [ ] Save & validate social/contact links: **Facebook ID/URL, WhatsApp, Telegram, and TikTok** with 1-tap open/copy.
- [ ] **Two-Factor Authentication (2FA):**
  - [ ] Free offline-capable **TOTP Authenticator App 2FA** (QR/secret + recovery codes).
  - [ ] Free **Email OTP 2FA** (and Phone OTP where free-tier SMS quota is configured).

### 3.2 Exact Prompt to Paste for Phase 3
```text
STEP 0 — MANDATORY PREVIOUS MODULE AUDIT:
Audit `techwithrakibofficial/Amar-Taka`, verify Module 2 code, tests, and green GitHub Actions build. Fix any issues first.

PRE-FLIGHT CHECK (STOP & WAIT FOR "DONE"):
List exact Supabase Free Tier setup steps (URL, Anon Key via GitHub Secrets, RLS SQL schema, Facebook OAuth & Email/TOTP 2FA config—never ask me to paste secrets in chat). Wait for: DONE.

EXECUTION (STRICT SILENCE AFTER "DONE"):
Implement Module 3 (`45% -> 70%`):
1. Guest-first access + Email, Phone, and Facebook OAuth via Supabase Free Tier with strict Row-Level Security (RLS).
2. Automatic Guest-to-Account data migration & real-time background cloud sync with offline queue.
3. User Profile screen: Avatar upload/compression, multiple labeled phone numbers with usage tracking, and validated Facebook, WhatsApp, Telegram, and TikTok profile links.
4. 2FA security settings: TOTP Authenticator App (QR + backup codes) and Email/Phone OTP verification.
5. Sync & auth unit tests in CI. Update `PROJECT_STATE.md`, verify green APK build, and output `Completed: 70% | Remaining: 30%` + Module 4 handoff prompt.
```

---

## PHASE 4: Built-In Free App Lock & Play-Store-Safe bKash/Nagad Parser (`70% -> 88%`)

### 4.1 Implementation Checklist
- [ ] **100% Free Built-In App Lock:** Offline Biometric (Fingerprint/Face) + 4-digit PIN lock (salted cryptographic hash stored in Android Keystore / EncryptedSharedPreferences) with instant lock on app minimize.
- [ ] **Play-Store-Safe Opt-In Notification Auto-Tracker:**
  - [ ] Zero `READ_SMS` permission; OFF by default; never prompts on launch.
  - [ ] Manual toggle in `Settings > Auto-Track Transactions` with transparent Bengali + English disclosure modal before opening Android Notification Access settings.
  - [ ] Local-only parser for bKash, Nagad, Rocket, Upay, and bank notifications + manual SMS paste parser.

### 4.2 Exact Prompt to Paste for Phase 4
```text
STEP 0 — MANDATORY PREVIOUS MODULE AUDIT:
Audit `techwithrakibofficial/Amar-Taka` and verify Module 3 build & tests are green before proceeding.

PRE-FLIGHT CHECK (STOP & WAIT FOR "DONE"):
List Android native manifest/plugin prerequisites for BiometricPrompt, EncryptedSharedPreferences, and opt-in NotificationListenerService. Wait for: DONE.

EXECUTION (STRICT SILENCE AFTER "DONE"):
Implement Module 4 (`70% -> 88%`):
1. Built-in free Biometric + 4-digit PIN App Lock with Android Keystore hashing and background auto-lock.
2. Strictly opt-in Android `NotificationListenerService` (NO `READ_SMS`, OFF by default, Bengali + English privacy disclosure before opening system settings) + manual SMS paste parser for bKash, Nagad, Rocket, Upay, and bank alerts.
3. Unit tests for PIN verification and MFS transaction regex parsing in CI.
4. Update `PROJECT_STATE.md`, confirm green APK build, and output `Completed: 88% | Remaining: 12%` + Module 5 handoff prompt.
```

---

## PHASE 5: Hybrid OTA + 3-Day Mandatory APK Updater & Final Audit (`88% -> 100%`)

### 5.1 Implementation Checklist
- [ ] **Silent Micro-Updates (OTA):** Silently fetch and apply minor web/UI config updates online without user disruption.
- [ ] **3-Day Smart APK Updater (GitHub Releases API):**
  - [ ] Checks `https://api.github.com/repos/techwithrakibofficial/Amar-Taka/releases/latest` on first cold launch after clearing recent apps each day.
  - [ ] **Days 1–2:** Glassmorphism update popup with **"এখনই আপডেট করুন (Update Now)"** (in-app APK downloader + `PackageInstaller` intent + direct GitHub Release link) and **"পরে করব (Remind Me Later)"** skip button.
  - [ ] **Day 3:** Clear Bengali warning that failing to update today will lock the old APK from tomorrow (`আজকের মধ্যে আপডেট না করলে আগামীকাল থেকে পুরনো ভার্সনটি আর ব্যবহার করা যাবে না`).
  - [ ] **After 3 Days (72h+):** Non-dismissible full-screen mandatory update blocker (back button, outside tap, and skip disabled) requiring update via in-app installer or GitHub Release link.
- [ ] **Final Official Claude Audit:** Run a full security, anti-duplication, math accuracy, and performance audit using your official Claude account.
- [ ] **v1.0.0 Production Release:** Tag `v1.0.0` in GitHub to publish the signed release APK.

### 5.2 Exact Prompt to Paste for Phase 5 & Final Claude Audit
```text
STEP 0 — MANDATORY PREVIOUS MODULE AUDIT:
Perform a complete repository-wide audit of `techwithrakibofficial/Amar-Taka` (all modules 0% -> 88%, security, anti-duplication, Play Store compliance, and GitHub Actions logs). Fix any bugs or warnings first.

PRE-FLIGHT CHECK (STOP & WAIT FOR "DONE"):
List Android `REQUEST_INSTALL_PACKAGES` / FileProvider manifest prerequisites for the in-app APK updater. Wait for: DONE.

EXECUTION (STRICT SILENCE AFTER "DONE"):
Implement Module 5 (`88% -> 100%`):
1. Silent OTA micro-updater for minor bundle/config updates.
2. GitHub Releases API 3-day smart APK updater (cold-launch daily check, Days 1-2 skip/update, Day 3 final Bengali warning, Day 4+ non-dismissible mandatory update screen with in-app APK download/install + GitHub Release link).
3. Unit tests for 3-day grace/warning/lockout timer states.
4. Complete `README.md`, `SECURITY.md`, `SETUP_GUIDE.md`, and `PROJECT_STATE.md` (`100% Complete`), configure GitHub Release workflow on `v*` tags, verify green CI, and output the Final Project Completion Report.
```

---

## Quick Emergency Handoff Prompt (If Any AI Account Hits Free Limit Mid-Module)
Paste this into a new free AI account (Google Jules, co.new, Copilot, or Claude) anytime a limit runs out:
```text
Inspect `https://github.com/techwithrakibofficial/Amar-Taka.git`, `PROJECT_STATE.md`, recent commits, and the latest GitHub Actions workflow run. Do NOT rewrite any completed or working files. Detect the exact current completion percentage, fix any broken CI build if present, and continue strictly from the next unfinished checklist item in `Amar-Taka-A-to-Z-Roadmap.md` following Pre-Flight -> DONE -> Strict Silence -> Continuous GitHub Push + CI Verification.
```
