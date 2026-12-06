export interface OtaManifest {
  version: string;
  minSupportedVersion?: string;
  noticeBn?: string;
  noticeEn?: string;
}

const OTA_MANIFEST_URL =
  'https://raw.githubusercontent.com/techwithrakibofficial/Amar-Taka/main/ota-manifest.json';
const OTA_CACHE_KEY = 'amartaka.otaManifest';

export async function checkOtaManifest(): Promise<OtaManifest | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(OTA_MANIFEST_URL, {
      signal: controller.signal,
      cache: 'no-store',
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<OtaManifest>;
    if (!data || typeof data.version !== 'string') return null;
    const manifest: OtaManifest = {
      version: data.version,
      minSupportedVersion: data.minSupportedVersion,
      noticeBn: data.noticeBn,
      noticeEn: data.noticeEn,
    };
    try {
      localStorage.setItem(OTA_CACHE_KEY, JSON.stringify(manifest));
    } catch {
      // Ignore storage failure
    }
    return manifest;
  } catch {
    return null;
  }
}
