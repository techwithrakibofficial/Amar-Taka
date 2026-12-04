# Amar Taka (আমার টাকা)

> **Personal Income & Expense Manager** — built for Bangladesh by **TechSomadhan**.
> Offline-first, privacy-friendly, bilingual (বাংলা / English), and wrapped for Android with Capacitor.

<p align="center">
  <img src="resources/icon.png" width="112" alt="Amar Taka app icon" />
</p>

## Status — Module 1 of 5 (20%)

The foundation is complete: Android adaptive icons, a bilingual glassmorphism shell, a central
smart-visual-effects controller, unit tests, and an automated debug-APK pipeline.

| Track | State |
| --- | --- |
| Adaptive icons (mdpi → xxxhdpi, anydpi-v26, monochrome) | ✅ |
| Capacitor + React + TypeScript + Vite + Tailwind + Framer Motion | ✅ |
| Bangla / English shell with persistence | ✅ |
| Glassmorphism design tokens | ✅ |
| Smart effects: Full / Lite / Off + low-RAM & battery-saver fallback | ✅ |
| Unit tests (effects, formatting, i18n parity, shell) | ✅ |
| GitHub Actions debug APK build | ✅ |
| Income/expense ledger & charts | Module 2 |
| Guest-to-account sync, profile, 2FA | Module 3 |
| App lock & notification parser | Module 4 |
| Updater & release pipeline | Module 5 |

See [`Amar-Taka-A-to-Z-Roadmap.md`](Amar-Taka-A-to-Z-Roadmap.md) for the full roadmap and
[`PROJECT_STATE.md`](PROJECT_STATE.md) for the engineering handoff state.

## Tech stack

- **UI:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS 4 (CSS-first tokens) + custom glass primitives
- **Motion:** Framer Motion 14
- **Native shell:** Capacitor 9 (Android)
- **Tests:** Vitest 5 + Testing Library + jsdom
- **CI:** GitHub Actions → `Amar-Taka-v1.0.0-debug.apk`

## Local development

```bash
npm install
npm run dev        # Vite dev server
npm run build      # type-check + production bundle
npm test           # unit tests (vitest run)
npm run lint       # oxlint
```

Optional Supabase configuration (not needed until Module 3):

```bash
cp .env.example .env.local
# fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### Android

```bash
npm run cap:sync        # build web bundle + sync into android/
npm run android:debug   # assemble debug APK (requires JDK 21 + Android SDK 37)
```

The generated APK lives at `android/app/build/outputs/apk/debug/app-debug.apk`.

## CI/CD

`.github/workflows/build-apk.yml` runs on every push to `main`:

1. `npm ci`, lint, unit tests, production build — with
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` supplied from repository secrets.
2. Capacitor sync, Gradle `assembleDebug` on JDK 21 / Android SDK 37.
3. Uploads the artifact **`Amar-Taka-v1.0.0-debug`** (APK + SHA-256).

Download it from the repository's **Actions → Build Debug APK → Artifacts** section.

> Add the secrets at `Settings → Secrets and variables → Actions`. Empty secrets are safe in
> Module 1; cloud sync simply shows as “Offline only” in Settings.

## Icons

`icons.zip` contains the two original candidate icons. The higher-contrast icon without a baked-in
wordmark (`amar_taka_icon.png`) was selected and rebuilt for Android:

- Adaptive foreground scaled to a **66% safe zone** of the 108dp canvas
- `mipmap-anydpi-v26` XML with background, foreground and Android 13 monochrome layers
- Legacy launcher + round icons for `mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, `xxxhdpi`
- Branded splash screens and a 512px Play Store asset

Regenerate everything with:

```bash
python3 scripts/generate_icons.py
```

Details and measurements: [`docs/ICON_ANALYSIS.md`](docs/ICON_ANALYSIS.md).

## Project structure

```
src/
  components/     glass UI, navigation, icons, ambient background
  effects/        smart visual-effects controller + tests
  i18n/           BN/EN dictionaries, provider, BDT formatter + tests
  screens/        Home, Ledger, Reports, Settings
  styles/         Tailwind entry + glassmorphism tokens
  config/         build-time Supabase configuration
android/          Capacitor Android project (package com.techsomadhan.amartaka)
scripts/          reproducible icon/splash generator
resources/        generated icon and store artwork
.github/          debug APK + autonomous audit workflows
```

## Privacy

Amar Taka is designed to work fully offline. No ads, no analytics, no background tracking.
Cloud sync is optional and will only be enabled when the user signs in (Module 3).
Android backups are disabled for app data.

## License

Copyright © 2026 TechSomadhan. All rights reserved.
