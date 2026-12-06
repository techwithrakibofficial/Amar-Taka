export interface SemVer {
  major: number;
  minor: number;
  patch: number;
}

export function parseSemVer(versionStr: string): SemVer | null {
  const clean = versionStr.trim().replace(/^v/i, '');
  const parts = clean.split('.');
  if (parts.length < 3) return null;
  const major = parseInt(parts[0], 10);
  const minor = parseInt(parts[1], 10);
  const patch = parseInt(parts[2], 10);
  if (isNaN(major) || isNaN(minor) || isNaN(patch)) return null;
  return { major, minor, patch };
}

/**
 * Returns:
 *  1 if b > a (b is newer)
 * -1 if a > b (a is newer)
 *  0 if a === b
 */
export function compareSemVer(aStr: string, bStr: string): number {
  const a = parseSemVer(aStr);
  const b = parseSemVer(bStr);
  if (!a || !b) return 0;

  if (b.major !== a.major) return b.major > a.major ? 1 : -1;
  if (b.minor !== a.minor) return b.minor > a.minor ? 1 : -1;
  if (b.patch !== a.patch) return b.patch > a.patch ? 1 : -1;
  return 0;
}

export function isNewerVersion(currentVersion: string, latestVersion: string): boolean {
  return compareSemVer(currentVersion, latestVersion) === 1;
}
