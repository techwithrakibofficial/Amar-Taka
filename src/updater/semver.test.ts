import { describe, expect, it } from 'vitest';
import { parseSemVer, compareSemVer, isNewerVersion } from './semver';

describe('semver logic', () => {
  it('parses valid semver strings with or without v prefix', () => {
    expect(parseSemVer('1.0.0')).toEqual({ major: 1, minor: 0, patch: 0 });
    expect(parseSemVer('v1.2.3')).toEqual({ major: 1, minor: 2, patch: 3 });
    expect(parseSemVer('invalid')).toBeNull();
  });

  it('correctly compares semantic versions', () => {
    expect(compareSemVer('1.0.0', '1.0.1')).toBe(1);
    expect(compareSemVer('1.0.0', '1.1.0')).toBe(1);
    expect(compareSemVer('1.0.0', '2.0.0')).toBe(1);
    expect(compareSemVer('1.0.0', '1.0.0')).toBe(0);
    expect(compareSemVer('1.0.1', '1.0.0')).toBe(-1);
  });

  it('detects newer version availability', () => {
    expect(isNewerVersion('1.0.0', '1.0.1')).toBe(true);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
    expect(isNewerVersion('1.1.0', '1.0.9')).toBe(false);
  });
});
