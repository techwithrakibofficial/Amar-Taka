# Amar Taka (আমার টাকা) — A-to-Z Master Roadmap & Checkable Tracker

> **ব্যবহারের নিয়ম:** প্রতিটি ধাপ শেষ হলে GitHub-এ ফাইলটির ডানপাশের পেন্সিল আইকনে (Edit) ক্লিক করে `- [ ]`-এর ভেতরে `x` বসিয়ে `- [x]` করে `Commit changes` দিন—তাহলে স্থায়ীভাবে টিক (✓) চিহ্ন বসে যাবে।

---

## প্রজেক্টের মূল তথ্য (Project Identity)
- **App Name:** Amar Taka (আমার টাকা)
- **Tagline:** Personal Income & Expense Manager
- **Developer:** TechSomadhan
- **Android Package Name:** `com.techsomadhan.amartaka`
- **GitHub Repo:** `https://github.com/techwithrakibofficial/Amar-Taka`

---

## PHASE 0: প্রাথমিক প্রস্তুতি ও GitHub সেটআপ (0%)

- [ ] **ধাপ ০.১ — রোডম্যাপ ও আইকন আপলোড:**
  - **আপনাকে যা করতে হবে:** আপনার GitHub রিপোজিটরির (`https://github.com/techwithrakibofficial/Amar-Taka`) মূল পেজে গিয়ে **`uploading an existing file`**-এ ক্লিক করুন। এই `Amar-Taka-A-to-Z-Roadmap.md` ফাইলটি এবং আপনার ২টি আইকনের জিপ ফাইলটি **`icons.zip`** নামে একসাথে সিলেক্ট করে নিচে **`Commit changes`** বাটনে ক্লিক করুন।

- [ ] **ধাপ ০.২ — দ্বিতীয় GitHub অ্যাকাউন্ট (Collaborator) যোগ করা:**
  - **আপনাকে যা করতে হবে:** মূল অ্যাকাউন্ট (`techwithrakibofficial`) থেকে এই লিংকে যান: `https://github.com/techwithrakibofficial/Amar-Taka/settings/access` -> **`Add people`** বাটনে ক্লিক করে আপনার দ্বিতীয় GitHub অ্যাকাউন্টের ইউজারনেম দিয়ে অ্যাড করুন। এরপর দ্বিতীয় অ্যাকাউন্টে লগইন করে `https://github.com/techwithrakibofficial/Amar-Taka/invitations` লিংকে গিয়ে **`Accept invitation`** দিন।

- [ ] **ধাপ ০.৩ — AI এজেন্টের জন্য নিরাপদ GitHub Token (PAT) তৈরি:**
  - **আপনাকে যা করতে হবে:** এই লিংকে যান: `https://github.com` -> **`Generate new token`** ক্লিক করুন -> Token name দিন `AmarTaka-AI` -> **Repository access**-এ **`Only select repositories`** সিলেক্ট করে `Amar-Taka` বেছে নিন -> **Permissions > Repository permissions**-এ **Actions (Read & write)**, **Contents (Read & write)**, **Metadata (Read-only)** এবং **Workflows (Read & write)** দিয়ে **`Generate token`** ক্লিক করে টোকেনটি কপি করে নিরাপদ জায়গায় রাখুন।

- [ ] **ধাপ ০.৪ — ফ্রি ক্লাউড ডাটাবেস (Supabase) অ্যাকাউন্ট তৈরি:**
  - **আপনাকে যা করতে হবে:** `https://supabase.com` ওয়েবসাইটে গিয়ে GitHub অ্যাকাউন্ট দিয়ে ফ্রি সাইন-ইন করুন -> **`New Project`** ক্লিক করে `AmarTaka` নামে একটি ফ্রি প্রজেক্ট খুলুন -> প্রজেক্ট তৈরি হলে **Project Settings > API** থেকে **`Project URL`** এবং **`anon public key`** কপি করে রাখুন (এটি অফলাইন-টু-অনলাইন সিঙ্ক, প্রোফাইল ছবি, 2FA ও অ্যাকাউন্টের জন্য ১০০% ফ্রি)।

---

## PHASE 1: ফাউন্ডেশন, আইকন সেটআপ ও প্রথম APK বিল্ড (0% -> 20%)

- [ ] **ধাপ ১.১ — কোডিং এজেন্টে প্রজেক্ট কানেক্ট করা:**
  - **আপনাকে যা করতে হবে:** মোবাইল ব্রাউজারে **`https://jules.google.com`** (Google Jules — ফ্রি ও হাই লিমিট) অথবা **`https://co.new`** ওপেন করে আপনার GitHub অ্যাকাউন্ট কানেক্ট করুন এবং **`techwithrakibofficial/Amar-Taka`** রিপোজিটরিটি সিলেক্ট করুন।

- [ ] **ধাপ ১.২ — Module 1 প্রম্পট রান করা:**
  - **আপনাকে যা করতে হবে:** নিচের ইংরেজি প্রম্পটটি কপি করে এজেন্টে পেস্ট করুন। এজেন্ট Pre-Flight চেক দেখালে আপনি শুধু **`DONE`** লিখে রিপ্লাই দেবেন:

```text
# MODULE 1 PROMPT (0% -> 20%): Foundation, Icon ZIP Analyzer & Automated APK CI/CD
Act as a Principal Android Architect & DevOps Lead.
Project: Amar Taka (আমার টাকা) | Tagline: Personal Income & Expense Manager | Developer: TechSomadhan | Package: com.techsomadhan.amartaka | Repo: https://github.com/techwithrakibofficial/Amar-Taka.git

PHASE 1: PRE-FLIGHT CHECK (STOP & WAIT FOR "DONE")
Inspect `techwithrakibofficial/Amar-Taka` (including `icons.zip`). List ONLY missing permissions/prerequisites if any, then STOP and wait for my exact reply: DONE.

PHASE 2: SILENT EXECUTION AFTER "DONE"
1. Analyze `icons.zip` (2 candidate icons), pick the highest-contrast icon matching a dark Glassmorphism UI, scale foreground to 66% safe-zone, and generate all Android Adaptive Icon densities (`mipmap-anydpi-v26`, `mipmap-mdpi` to `xxxhdpi`).
2. Initialize Capacitor + React + TypeScript + Vite + Tailwind CSS + Framer Motion with bilingual (BN/EN) shell, Glassmorphism design tokens, and a central Smart Visual Effects controller (`Full`, `Lite`, `Off` with auto low-RAM/battery-saver fallback).
3. Create `.github/workflows/build-apk.yml` to run unit tests and compile `Amar-Taka-v1.0.0-debug.apk` automatically on push.
4. Maintain `PROJECT_STATE.md`, push sub-tasks atomically, verify green GitHub Actions CI, and output the Module 2 Handoff Prompt at 20%.
```

- [ ] **ধাপ ১.৩ — প্রথম APK ডাউনলোড ও টেস্ট:**
  - **আপনাকে যা করতে হবে:** GitHub রিপোজিটরির **`Actions`** ট্যাবে গিয়ে বিল্ড সবুজ (`✓`) হলে নিচে **Artifacts** থেকে **`Amar-Taka-v1.0.0-debug`** ডাউনলোড করে ফোনে ইনস্টল ও চেক করুন।

---

## PHASE 2: গ্লাসমরফিজম ড্যাশবোর্ড, আয়-ব্যয়ের হিসাব ও ব্যাকআপ (20% -> 45%)

- [ ] **ধাপ ২.১ — Module 2 প্রম্পট রান করা:**
  - **আপনাকে যা করতে হবে:** আগের সেশনের শেষে এজেন্ট যে Handoff Prompt দেবে সেটি (অথবা নিচের প্রম্পটটি) কপি করে এজেন্টে দিন, Pre-Flight চেকের পর **`DONE`** লিখুন এবং GitHub Actions বিল্ড সবুজ হওয়া পর্যন্ত অপেক্ষা করুন:

```text
# MODULE 2 PROMPT (20% -> 45%): Core Income/Expense Ledger, Charts & JSON/CSV Backup
STEP 0: Audit `techwithrakibofficial/Amar-Taka`, commits, `PROJECT_STATE.md`, and latest GitHub Actions run. Fix any regressions first.
PRE-FLIGHT: List any missing prerequisites for Module 2, then STOP and wait for DONE.
AFTER DONE (Silent Execution):
1. Build full BDT (৳) Income & Expense CRUD, custom categories, recurring entries, search/filter, and interactive monthly summary dashboard with animated charts.
2. Implement 100% offline local persistence (IndexedDB/SQLite) + 1-click JSON & CSV export/import backup with schema validation.
3. Add unit tests for all financial calculations and backup parser, push to GitHub, verify green CI, and output Module 3 Handoff Prompt at 45%.
```

---

## PHASE 3: গেস্ট-টু-অ্যাকাউন্ট অটো-সিঙ্ক, প্রোফাইল, সোশ্যাল লিংক ও 2FA (45% -> 70%)

- [ ] **ধাপ ৩.১ — GitHub Secrets-এ Supabase কী যোগ করা (প্রয়োজন হলে):**
  - **আপনাকে যা করতে হবে:** `https://github.com/techwithrakibofficial/Amar-Taka/settings/secrets/actions` লিংকে গিয়ে **`New repository secret`** ক্লিক করে `VITE_SUPABASE_URL` এবং `VITE_SUPABASE_ANON_KEY` সেভ করুন (কখনো চ্যাটে পাসওয়ার্ড বা কী পেস্ট করবেন না)।

- [ ] **ধাপ ৩.২ — Module 3 প্রম্পট রান করা:**
  - **আপনাকে যা করতে হবে:** নিচের প্রম্পটটি এজেন্টে পেস্ট করুন এবং Pre-Flight চেকের পর **`DONE`** লিখুন:

```text
# MODULE 3 PROMPT (45% -> 70%): Guest-to-Account Auto-Sync, Profile Directory & 2FA
STEP 0: Audit `techwithrakibofficial/Amar-Taka`, commits, and latest CI run. Fix any issues first.
PRE-FLIGHT: List exact Supabase/OAuth setup steps if needed, then STOP and wait for DONE.
AFTER DONE (Silent Execution):
1. Allow full offline Guest mode without login; when a user registers/logs in via Email, Phone, or Facebook OAuth (Supabase Free Tier), automatically migrate and sync all offline local data to their cloud account without duplicates.
2. Build Profile screen: Profile Picture upload/compress, Multiple Phone Numbers manager with per-number usage labels/notes, and verified links for Facebook ID, WhatsApp, Telegram, and TikTok.
3. Add free Two-Factor Authentication (2FA): Offline TOTP Authenticator App setup + backup recovery codes + free Email OTP verification.
4. Push to GitHub, verify green CI, and output Module 4 Handoff Prompt at 70%.
```

---

## PHASE 4: ফ্রি অ্যাপ লক ও Play Store-নিরাপদ bKash/Nagad পার্সার (70% -> 88%)

- [ ] **ধাপ ৪.১ — Module 4 প্রম্পট রান করা:**
  - **আপনাকে যা করতে হবে:** নিচের প্রম্পটটি এজেন্টে দিন, **`DONE`** লিখুন এবং বিল্ড পাস হওয়া পর্যন্ত অপেক্ষা করুন:

```text
# MODULE 4 PROMPT (70% -> 88%): Built-in App Lock & Opt-In bKash/Nagad Notification Parser
STEP 0: Audit `techwithrakibofficial/Amar-Taka` and latest CI run.
PRE-FLIGHT: List any native Android manifest/plugin checks, then STOP and wait for DONE.
AFTER DONE (Silent Execution):
1. Implement 100% free offline Biometric (Fingerprint/Face) + 4-digit salted PIN App Lock with background auto-lock and Settings toggle.
2. Implement Play-Store-safe opt-in Android `NotificationListenerService` + manual SMS paste parser for bKash, Nagad, Rocket, Upay, and bank notifications (100% local processing). Keep OFF by default; NEVER request READ_SMS or ask permission on startup; show clear BN/EN disclosure only when user manually toggles ON in Settings.
3. Add parser unit tests, push to GitHub, verify green CI, and output Module 5 Handoff Prompt at 88%.
```

---

## PHASE 5: স্মার্ট ৩-দিনের আপডেটার, ফাইনাল Claude অডিট ও রিলিজ (88% -> 100%)

- [ ] **ধাপ ৫.১ — Module 5 প্রম্পট রান করা:**
  - **আপনাকে যা করতে হবে:** নিচের প্রম্পটটি এজেন্টে দিয়ে **`DONE`** লিখুন:

```text
# MODULE 5 PROMPT (88% -> 100%): Silent OTA + 3-Day Mandatory APK Updater & Release Pipeline
STEP 0: Audit `techwithrakibofficial/Amar-Taka` and latest CI run.
PRE-FLIGHT: Confirm keystore signing fallback/secrets, then STOP and wait for DONE.
AFTER DONE (Silent Execution):
1. Build Dual Hybrid Updater: Silent background OTA micro-updates + Cold-launch GitHub Releases API checker (`techwithrakibofficial/Amar-Taka/releases/latest`).
2. Enforce 3-day APK update lifecycle: Days 1-2 skippable Glassmorphism modal (with direct in-app APK download/install + GitHub Release link); Day 3 final Bengali warning ("আজকের মধ্যে আপডেট না করলে আগামীকাল থেকে পুরনো ভার্সনটি আর ব্যবহার করা যাবে না"); After 72 hours non-dismissible mandatory Bengali update blocker.
3. Complete README.md, SECURITY.md, SETUP_GUIDE.md, run full test suite, and verify green release APK build at 100%.
```

- [ ] **ধাপ ৫.২ — অফিসিয়াল Claude AI দিয়ে ফাইনাল অডিট (ঐচ্ছিক কিন্তু সেরা):**
