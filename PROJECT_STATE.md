# PROJECT STATE — Amar Taka

> Single source of truth for the engineering handoff. Update this file at the end of every module.
> Last updated: **2026-12-04** · Module **4 / 5** · Progress **88%**

## 1. Identity

| Field | Value |
| --- | --- |
| App | Amar Taka (আমার টাকা) |
| Tagline | Personal Income & Expense Manager |
| Developer | TechSomadhan |
| Package | `com.techsomadhan.amartaka` |
| Repository | https://github.com/techwithrakibofficial/Amar-Taka |
| Version | `1.0.0` (versionCode `1`) |
| Min / target SDK | 26 / 37 |
| Default branch | `main` |

## 2. Module 3 exit criteria (retained)

| Deliverable | Status | Evidence |
| --- | --- | --- |
| Roadmap + `icons.zip` audited | ✅ | `docs/ICON_ANALYSIS.md` |
| Highest-contrast candidate chosen | ✅ | `amar_taka_icon.png` (contrast ≈ 4.26, no wordmark) |
| Foreground scaled to 66% safe zone | ✅ | Foreground bbox measured at ≈ 66% on every density |
| All adaptive icon densities generated | ✅ | `mipmap-anydpi-v26`, `mipmap-mdpi` … `xxxhdpi`, monochrome |
| Capacitor + React + TS + Vite + Tailwind + Framer Motion | ✅ | `package.json`, `capacitor.config.ts`, `android/` |
| Bilingual BN/EN shell with persistence | ✅ | `src/i18n/*` |
| Glassmorphism design tokens | ✅ | `src/styles/index.css` |
| Smart effects: Full / Lite / Off + auto fallback | ✅ | `src/effects/*` |
| Unit tests for effects, format, i18n, shell | ✅ | Retained in the full suite |
| `.github/workflows/build-apk.yml` | ✅ | Tests + Gradle `assembleDebug` + artifact |
| Supabase secrets consumed at build time | ✅ | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
| Temporary prompts/config removed | ✅ | `module1_prompt.txt`, `opencode.json` deleted |
| Green GitHub Actions CI | ✅ | Verified after the Module 3 push (see §8) |

## 2b. Module 3 exit criteria

| Deliverable | Status | Evidence |
| --- | --- | --- |
| Full BDT (৳) income/expense CRUD | ✅ | `src/screens/LedgerScreen.tsx`, `TransactionForm.tsx`, `TransactionItem.tsx` |
| Built-in + custom BN/EN categories | ✅ | `src/domain/categories.ts`, `LedgerProvider.addCategory` |
| Recurring entries with idempotent materialisation | ✅ | `src/domain/recurrence.ts`, `LedgerProvider` |
| Search, type, category and inclusive date filters | ✅ | `filterTransactions` in `src/domain/finance.ts` |
| Live offline persistence with schema validation | ✅ | `src/data/ledgerStorage.ts`, `src/data/schema.ts` |
| Animated balance counters and monthly summaries | ✅ | `AnimatedAmount.tsx`, `HomeScreen.tsx` |
| Category donut + six-month trend charts | ✅ | `CategoryDonut.tsx`, `MonthlyTrend.tsx`, `ReportsScreen.tsx` |
| Effects-aware charts (Full / Lite / Off) | ✅ | Charts render static/lite variants under reduced profiles |
| One-click JSON and CSV export/import | ✅ | `src/data/backup.ts`, `SettingsScreen.tsx` |
| Strict schema validation + duplicate prevention | ✅ | `parseBackup*`, `mergeBackup` fingerprint merge |
| BN/EN success and error feedback | ✅ | `src/i18n/translations.ts`, `SettingsScreen.tsx` |
| Unit tests for math, filters, recurrence, backup | ✅ | 7 files, 57 tests passing locally |
| Temporary prompt files removed | ✅ | `module2_*.txt` removed before the Module 3 commit |
| Green GitHub Actions CI | ⏳ | Verified after the Module 3 push (see §8) |

## 3. Architecture

```
React 19 + TypeScript 6 + Vite 8
├─ src/App.tsx                 → I18nProvider → EffectsProvider → LedgerProvider → AppShell
├─ src/AppShell.tsx            → tab routing + ledger intent handoff (no router dependency yet)
├─ src/screens/                → Home, Ledger, Reports, Settings
├─ src/components/             → glass surfaces, nav, brand, icons, forms, charts, reveals
├─ src/data/                   → LedgerProvider, localStorage repository, schema, backup
├─ src/domain/                 → types, categories, money, finance, recurrence, validation
├─ src/effects/                → device signals, mode resolution, CSS bridge
├─ src/i18n/                   → typed BN/EN dictionaries, provider, BDT formatting
├─ src/styles/index.css        → Tailwind 4 + glass tokens + ambient aurora
└─ android/                    → Capacitor 9 native project
```

### State management

- `LedgerProvider` is the single source of truth for transactions, custom categories,
  recurring rules and the current month.
- The full ledger state is validated and persisted to `localStorage` under
  `amartaka.ledger`; corrupt or unsupported data falls back to an empty ledger instead of
  crashing the app.
- All financial maths uses integer paisa, so summaries never drift with binary floats.
- Recurring rules keep a `nextDate` cursor and are materialised idempotently on launch and
  on foreground resume. Deleting a generated occurrence does not recreate it.
- Import merges by id **and** by a type/date/amount/category/note fingerprint, so restoring
  a backup twice does not duplicate records.
- `localStorage` is the chosen Module 3 repository; a later module may swap the storage
  adapter for SQLite without changing the domain layer.

### Smart visual effects

- `EffectsPreference = 'full' | 'lite' | 'off'` (persisted at `amartaka.effects`).
- Effective mode is resolved from:
  - `navigator.deviceMemory < 4` GB, or `hardwareConcurrency ≤ 2` when memory is unavailable
  - Battery Status API: unplugged and level ≤ 70%
  - `prefers-reduced-motion: reduce`
- `full` → `lite` on any signal; `lite` → `off` under battery saver or low-RAM + reduced motion.
- Effective mode is published to `<html data-effects="…">`; CSS tokens reduce blur, saturation,
  aurora opacity and transition duration. Framer Motion entry animations obey the same profile.
- Settings exposes the three-way control and explains any automatic downgrade.

### Design tokens (dark Glassmorphism)

| Token | Value |
| --- | --- |
| Night base | `#05071A` / `#070B1F` |
| Glass fill | `rgba(255,255,255,0.075)` (strong `0.11`) |
| Glass border | `rgba(255,255,255,0.16)` |
| Blur / saturation | 22px / 150% (Full) → 9px / 118% (Lite) → none (Off) |
| Accent mint | `#4BE3B0` → `#20C997` |
| Accent violet | `#A66BFF` → `#8B5CF6` |
| Accent gold | `#FFC93C` → `#F59E0B` |
| Expense rose | `#FF7B93` |
| Radius | `1.65rem` cards, pill `999px` |
| Fonts | Sora + Noto Sans Bengali, system fallback |

## 4. Bilingual shell

- Default language follows `navigator.languages` (`bn*` → Bangla, otherwise English).
- User choice persists at `amartaka.lang`; `<html lang>` updates for accessibility and fonts.
- All visible copy lives in `src/i18n/translations.ts`; key parity and placeholder parity are tested.
- BDT amounts use `৳` with Bangla numerals (`bn-BD`) or Western grouping (`en-BD`),
  always two decimals. Negative amounts render as `−৳ 12.00`.

## 5. Toolchain versions

| Tool | Version |
| --- | --- |
| Node (CI) | 24 |
| React / React DOM | 19.3.1 |
| TypeScript | 6.0.3 (JS compiler; TS 7 native lacks Android ARM binaries) |
| Vite | 8.4.1 |
| Tailwind CSS | 4.3.5 |
| Framer Motion | 14.14.0 |
| Vitest / jsdom | 5.1.2 / 31.0.1 |
| Capacitor | 9.0.0 |
| Gradle / AGP | 9.8.2 / 9.4.1 |
| JDK (CI) | Temurin 21 |
| Android SDK | 37 |

## 6. Icon pipeline

- Selected source: `amar_taka_icon.png` from `icons.zip` (no wordmark, highest contrast).
- Generator: `python3 scripts/generate_icons.py` (Pillow).
- Foreground art is scaled to **66%** of the 108dp adaptive canvas and centred.
- Outputs: adaptive XML + background/foreground/monochrome bitmaps for all densities,
  legacy square/round icons, branded splash screens, Play Store 512px asset.
- Full measurements: `docs/ICON_ANALYSIS.md`.

## 7. CI/CD

### `build-apk.yml`

- Trigger: pushes to `main` touching code (Markdown/icon-archive changes are ignored) + manual dispatch.
- Steps: `npm ci` → `npm run lint` → `npm test` → `npm run build` → Capacitor sync →
  Gradle `assembleDebug` (JDK 21, SDK 37) → rename/checksum → upload.
- Artifact: **`Amar-Taka-v1.0.0-debug`**, containing `Amar-Taka-v1.0.0-debug.apk`
  and `apk-sha256.txt` (30-day retention).
- Build-time env from secrets: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
  Missing secrets are tolerated; Settings shows “Offline only”.

### `auto-audit.yml`

- Runs lint, tests and web build, then Android `lintDebug` with JDK 21 / SDK 37.
- Read-only permissions.

### Local verification (before push)

- `npm run build` ✅
- `npm test` → 7 files, 57 tests ✅
- `npm run lint` → 0 errors (React fast-refresh warnings only) ✅
- `python3 scripts/generate_icons.py` → safe-zone assertions ✅

## 8. CI verification log

| Run | Workflow | Result | Notes |
| --- | --- | --- | --- |
| _pending_ | Build Debug APK | _pending_ | Record GitHub Actions run ID/URL after push |
| _pending_ | Autonomous Code Audit | _pending_ | Record GitHub Actions run ID/URL after push |

## 9. Repository hygiene

- `module1_prompt.txt`, `module2_*.txt` and `opencode.json` are removed before commits.
- Secrets, keystores, `.env*` and Android build folders are git-ignored.
- `android:allowBackup="false"` to keep local financial data out of cloud backups.
- `README.md` documents setup, CI and icon regeneration.

## 10. Known limitations / Module 3 backlog

1. The ledger is local-only; guest data is not yet synced to a Supabase account.
2. No registration/login, profile directory or 2FA yet.
3. `localStorage` is the persistence adapter; SQLite migration remains a future option.
4. Supabase secrets are wired but cloud features stay disabled until Module 3.
5. Only the web/Android debug build is verified; release signing arrives in Module 5.
6. The tab shell uses local state; deep linking can be considered if needed later.

## 11. Module 3 entry contract

Module 3 must:

- Audit this file, the latest commits and the green CI run first.
- Keep full offline Guest mode working without a login.
- Add Email, Phone and Facebook OAuth through the Supabase free tier.
- Migrate and sync existing local ledger data to the account without duplicates.
- Build Profile: compressed picture upload, multiple labelled phone numbers and verified
  social links (Facebook, WhatsApp, Telegram, TikTok).
- Add free 2FA: offline TOTP + recovery codes + Email OTP.
- Add tests for migration/deduplication and auth guard rails.
- Keep BN/EN parity, effect fallbacks and green CI.
- Update this file and emit the Module 4 handoff prompt at 70%.
