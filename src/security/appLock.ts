/**
 * App Lock PIN manager.
 *
 * Implements a 4-digit PIN lock using the Web Crypto API:
 * - SHA-256 hash with a random per-device salt (stored in localStorage).
 * - Raw PINs are never stored.
 * - Brute-force cooldown: 5 wrong attempts -> 30 second lockout.
 * - Supports setup, verify, change and disable flows.
 */

const SALT_KEY = 'amartaka.pinSalt';
const PIN_HASH_KEY = 'amartaka.pinHash';
const WRONG_ATTEMPTS_KEY = 'amartaka.pinWrongAttempts';
const LOCKOUT_KEY = 'amartaka.pinLockoutExpires';
const LOCKOUT_MS = 30_000;
const MAX_WRONG_ATTEMPTS = 5;

export type AutoLockTimeout = 'immediate' | '1 min' | '5 min' | 'off';

export type AppLockConfig = {
  locked: boolean;
  wrongAttempts: number;
  lockoutExpiresAt: number | null;
  autoLockTimeout: AutoLockTimeout;
  lastLockActionAt: string;
};

/** Empty lock configuration used when nothing is locked. */
export const DEFAULT_APP_LOCK_CONFIG: AppLockConfig = {
  locked: false,
  wrongAttempts: 0,
  lockoutExpiresAt: null,
  autoLockTimeout: '5 min',
  lastLockActionAt: new Date().toISOString(),
};

/** Load the per-device salt, generating and storing it on first use. */
export function loadOrCreateSalt(): Promise<string> {
  const existing = loadSalt();
  if (existing) return Promise.resolve(existing);
  const salt = generateSalt();
  storeSalt(salt);
  return Promise.resolve(salt);
}

/** Generate a random 16-byte salt. */
function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

/** Read the salt from localStorage. */
export function loadSalt(): string | null {
  try {
    return localStorage.getItem(SALT_KEY);
  } catch {
    return null;
  }
}

/** Persist the salt in localStorage. */
export function storeSalt(salt: string): void {
  try {
    localStorage.setItem(SALT_KEY, salt);
  } catch {
    // Storage may be unavailable; the lock simply cannot be activated.
  }
}

/** Validate a 4-digit PIN. */
export function isValidPinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/** Hash a PIN (4 digits) with the given salt using SHA-256 via Web Crypto. */
export async function hashPin(pin: string, salt: string): Promise<string> {
  if (!isValidPinFormat(pin)) {
    throw new Error('PIN must be exactly 4 digits');
  }
  const data = new TextEncoder().encode(`${pin}:${salt}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Store the PIN hash after setup. */
export async function setPinHash(pin: string, salt: string): Promise<void> {
  const hash = await hashPin(pin, salt);
  try {
    localStorage.setItem(PIN_HASH_KEY, hash);
  } catch {
    // Ignore storage failures.
  }
}

/** Read the stored PIN hash. */
export function getStoredPinHash(): string | null {
  try {
    return localStorage.getItem(PIN_HASH_KEY);
  } catch {
    return null;
  }
}

/** Whether a PIN is configured. */
export function isPinConfigured(): boolean {
  return getStoredPinHash() !== null;
}

/** Parse the stored wrong attempts (default 0). */
export function getWrongAttempts(): number {
  try {
    const raw = localStorage.getItem(WRONG_ATTEMPTS_KEY);
    if (!raw) return 0;
    return Math.max(0, parseInt(raw, 10) || 0);
  } catch {
    return 0;
  }
}

/** Read the stored lockout expiry timestamp (ms), or null. */
export function getLockoutExpiresAt(): number | null {
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    if (!raw) return null;
    return parseInt(raw, 10);
  } catch {
    return null;
  }
}

/** Record a wrong attempt; sets a 30s lockout once the 5th wrong attempt happens. */
export function recordWrongAttempt(): void {
  let attempts = getWrongAttempts();
  attempts += 1;
  try {
    localStorage.setItem(WRONG_ATTEMPTS_KEY, String(attempts));
  } catch {
    // Ignore storage failures.
  }

  if (attempts >= MAX_WRONG_ATTEMPTS) {
    try {
      localStorage.setItem(LOCKOUT_KEY, String(Date.now() + LOCKOUT_MS));
    } catch {
      // Ignore storage failures.
    }
  }
}

/** Reset wrong attempts after a successful PIN entry. */
export function resetWrongAttempts(): void {
  try {
    localStorage.removeItem(WRONG_ATTEMPTS_KEY);
    localStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

/** Whether the app is currently locked out (past the 5-attempt lockout). */
export function isLockedOut(): boolean {
  const expiresAt = getLockoutExpiresAt();
  return expiresAt !== null && Date.now() < expiresAt;
}

/** Remaining lockout seconds (0 when not locked out). */
export function getRemainingLockoutSeconds(): number {
  const expiresAt = getLockoutExpiresAt();
  if (expiresAt === null) return 0;
  return Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
}

/**
 * Verify a 4-digit PIN against the stored hash.
 * Records wrong attempts / lockout when it does not match.
 */
export async function verifyPin(pin: string): Promise<boolean> {
  if (!isPinConfigured()) return false;
  if (isLockedOut()) return false;

  const salt = loadSalt();
  if (!salt) return false;

  let storedHash: string;
  try {
    storedHash = localStorage.getItem(PIN_HASH_KEY) as string;
  } catch {
    return false;
  }

  const candidateHash = await hashPin(pin, salt);
  if (candidateHash === storedHash) {
    // Correct PIN: reset counters.
    resetWrongAttempts();
    return true;
  }

  // Wrong PIN: record the attempt and apply cooldown.
  recordWrongAttempt();
  return false;
}

/** Disable the PIN lock (removes stored hash and salt). */
export async function disablePin(): Promise<void> {
  try {
    localStorage.removeItem(PIN_HASH_KEY);
    localStorage.removeItem(SALT_KEY);
  } catch {
    // Ignore storage failures.
  }
  resetWrongAttempts();
}

/** Change the PIN: verify current pin, then store a new hash. */
export async function changePin(currentPin: string, newPin: string): Promise<void> {
  const salt = await loadOrCreateSalt();
  if (!(await verifyPin(currentPin))) {
    throw new Error('Current PIN is incorrect');
  }
  if (!isValidPinFormat(newPin)) {
    throw new Error('New PIN must be exactly 4 digits');
  }
  await setPinHash(newPin, salt);
  resetWrongAttempts();
}

/** Parse a stored auto-lock timeout preference string. */
export function parseAutoLockTimeout(value: string): AutoLockTimeout {
  switch (value) {
    case 'immediate':
      return 'immediate';
    case '1 min':
      return '1 min';
    case '5 min':
      return '5 min';
    case 'off':
      return 'off';
    default:
      return '5 min';
  }
}

/** Get the auto-lock timeout in minutes. */
export function autoLockTimeoutMinutes(timeout: AutoLockTimeout): number {
  switch (timeout) {
    case 'immediate':
      return 0;
    case '1 min':
      return 1;
    case '5 min':
      return 5;
    case 'off':
      return -1;
    default:
      return 5;
  }
}


export function getStoredAutoLockTimeout(): AutoLockTimeout {
  try {
    const raw = localStorage.getItem("amartaka.autoLockTimeout");
    return raw ? parseAutoLockTimeout(raw) : "5 min";
  } catch {
    return "5 min";
  }
}

export function setStoredAutoLockTimeout(timeout: AutoLockTimeout): void {
  try {
    localStorage.setItem("amartaka.autoLockTimeout", timeout);
  } catch {}
}

export function isBiometricEnabled(): boolean {
  try {
    return localStorage.getItem("amartaka.biometricEnabled") === "true";
  } catch {
    return false;
  }
}

export function setBiometricEnabled(enabled: boolean): void {
  try {
    localStorage.setItem("amartaka.biometricEnabled", enabled ? "true" : "false");
  } catch {}
}
