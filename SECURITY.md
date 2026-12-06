# Security Policy — Amar Taka

## Security Architecture
- **PIN & Lockout:** 4-digit PINs are never stored in plaintext. Each device generates a cryptographic random 16-byte salt (`crypto.getRandomValues`) and hashes `pin:salt` using Web Crypto `SHA-256`. Five consecutive wrong attempts trigger a 30-second lockout cooldown.
- **Native Biometrics:** Uses Android `androidx.biometric.BiometricPrompt` directly on-device via `AppSecurityPlugin` (`USE_BIOMETRIC`).
- **Play-Store-Safe Auto-Tracker:** `READ_SMS` and `RECEIVE_SMS` permissions are never requested or declared. Opt-in `NotificationListenerService` (`BIND_NOTIFICATION_LISTENER_SERVICE`) parses financial alerts 100% locally on-device only after explicit privacy disclosure consent in Settings.
- **Cloud & Backup Isolation:** `android:allowBackup="false"` prevents unauthorized Android cloud extraction of local financial data. Supabase Free Tier sync enforces Row-Level Security (RLS).
- **Build-Time Secrets:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are injected via GitHub Actions Secrets and never committed to git.

## Reporting a Vulnerability
Report security issues privately via GitHub Security Advisories at https://github.com/techwithrakibofficial/Amar-Taka/security.
