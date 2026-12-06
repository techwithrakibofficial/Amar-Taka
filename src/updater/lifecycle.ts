import type { UpdateUrgency } from './types';

export const WARNING_THRESHOLD_MS = 48 * 60 * 60 * 1000; // 48 hours (Day 3 start)
export const BLOCKING_THRESHOLD_MS = 72 * 60 * 60 * 1000; // 72 hours (Day 4 start)

const FIRST_SEEN_PREFIX = 'amartaka.updateFirstSeen.';

export function resolveUpdateUrgency(firstSeenAtMs: number, nowMs = Date.now()): UpdateUrgency {
  const elapsed = nowMs - firstSeenAtMs;
  if (elapsed >= BLOCKING_THRESHOLD_MS) {
    return 'blocking';
  }
  if (elapsed >= WARNING_THRESHOLD_MS) {
    return 'warning';
  }
  return 'optional';
}

export function getStoredFirstSeen(tagName: string): number | null {
  try {
    const raw = localStorage.getItem(`${FIRST_SEEN_PREFIX}${tagName}`);
    if (!raw) return null;
    const parsed = parseInt(raw, 10);
    return isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

export function recordFirstSeen(tagName: string, nowMs = Date.now()): number {
  const existing = getStoredFirstSeen(tagName);
  if (existing) return existing;
  try {
    localStorage.setItem(`${FIRST_SEEN_PREFIX}${tagName}`, String(nowMs));
  } catch {
    // Ignore storage failure
  }
  return nowMs;
}
