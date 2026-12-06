import { describe, expect, it, beforeEach } from 'vitest';
import {
  isValidPinFormat,
  hashPin,
  loadOrCreateSalt,
  parseAutoLockTimeout,
  autoLockTimeoutMinutes,
} from './appLock';

describe('appLock domain logic', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates 4-digit PIN format', () => {
    expect(isValidPinFormat('1234')).toBe(true);
    expect(isValidPinFormat('0000')).toBe(true);
    expect(isValidPinFormat('123')).toBe(false);
    expect(isValidPinFormat('12345')).toBe(false);
    expect(isValidPinFormat('abcd')).toBe(false);
  });

  it('hashes PIN deterministically with salt', async () => {
    const salt = 'abcdef1234567890';
    const hash1 = await hashPin('1234', salt);
    const hash2 = await hashPin('1234', salt);
    const hash3 = await hashPin('5678', salt);

    expect(typeof hash1).toBe('string');
    expect(hash1.length).toBe(64);
    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
  });

  it('loads or generates persistent salt', async () => {
    const salt1 = await loadOrCreateSalt();
    expect(typeof salt1).toBe('string');
    expect(salt1.length).toBe(32);

    const salt2 = await loadOrCreateSalt();
    expect(salt2).toBe(salt1);
  });

  it('parses auto-lock timeout preferences', () => {
    expect(parseAutoLockTimeout('immediate')).toBe('immediate');
    expect(parseAutoLockTimeout('1 min')).toBe('1 min');
    expect(parseAutoLockTimeout('5 min')).toBe('5 min');
    expect(parseAutoLockTimeout('off')).toBe('off');
    expect(parseAutoLockTimeout('unknown')).toBe('5 min');

    expect(autoLockTimeoutMinutes('immediate')).toBe(0);
    expect(autoLockTimeoutMinutes('1 min')).toBe(1);
    expect(autoLockTimeoutMinutes('5 min')).toBe(5);
    expect(autoLockTimeoutMinutes('off')).toBe(-1);
  });
});
