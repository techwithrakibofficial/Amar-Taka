# Setup & Build Guide — Amar Taka

## Prerequisites
- Node.js 24 & npm
- Java JDK 21 (Temurin) & Android SDK 37 (for native APK builds)
- Optional Supabase Free Tier project (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)

## Local Development (Web & Termux)
    git clone https://github.com/techwithrakibofficial/Amar-Taka.git
    cd Amar-Taka
    npm ci
    npm run lint
    npm test
    npm run build

## Android Sync & APK Build
    npx cap sync android
    cd android
    ./gradlew assembleDebug

## GitHub Actions CI/CD
1. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in GitHub Repository Secrets: https://github.com/techwithrakibofficial/Amar-Taka/settings/secrets/actions
2. Push to `main` to run `.github/workflows/auto-audit.yml` and `.github/workflows/build-apk.yml` (produces `Amar-Taka-v1.0.0-debug.apk`).
3. Manual APK builds can also be triggered anytime from GitHub Actions via `workflow_dispatch`.
