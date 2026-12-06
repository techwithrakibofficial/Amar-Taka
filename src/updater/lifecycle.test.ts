import { describe, expect, it, beforeEach } from 'vitest';
import {
  resolveUpdateUrgency,
  recordFirstSeen,
  getStoredFirstSeen,
  WARNING_THRESHOLD_MS,
  BLOCKING_THRESHOLD_MS,
} from './lifecycle';

describe('3-day update lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns optional for first 48 hours (Days 1-2)', () => {
    const firstSeen = 1000000;
    const hour10 = firstSeen + 10 * 60 * 60 * 1000;
    const hour47 = firstSeen + 47 * 60 * 60 * 1000;

    expect(resolveUpdateUrgency(firstSeen, hour10)).toBe('optional');
    expect(resolveUpdateUrgency(firstSeen, hour47)).toBe('optional');
  });

  it('returns warning on Day 3 (48 to 72 hours)', () => {
    const firstSeen = 1000000;
    const hour49 = firstSeen + WARNING_THRESHOLD_MS + 1000;
    const hour71 = firstSeen + BLOCKING_THRESHOLD_MS - 1000;

    expect(resolveUpdateUrgency(firstSeen, hour49)).toBe('warning');
    expect(resolveUpdateUrgency(firstSeen, hour71)).toBe('warning');
  });

  it('returns blocking after 72 hours (mandatory full-screen blocker)', () => {
    const firstSeen = 1000000;
    const hour73 = firstSeen + BLOCKING_THRESHOLD_MS + 1000;
    const day5 = firstSeen + 5 * 24 * 60 * 60 * 1000;

    expect(resolveUpdateUrgency(firstSeen, hour73)).toBe('blocking');
    expect(resolveUpdateUrgency(firstSeen, day5)).toBe('blocking');
  });

  it('persists and retrieves firstSeen timestamp per tag', () => {
    const tag = 'v1.0.1';
    const now = Date.now();
    expect(getStoredFirstSeen(tag)).toBeNull();

    const stored = recordFirstSeen(tag, now);
    expect(stored).toBe(now);
    expect(getStoredFirstSeen(tag)).toBe(now);

    // Idempotent: does not overwrite original timestamp
    const secondCall = recordFirstSeen(tag, now + 50000);
    expect(secondCall).toBe(now);
  });
});
