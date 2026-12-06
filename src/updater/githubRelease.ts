import type { AppReleaseInfo } from './types';
import { isNewerVersion } from './semver';

const GITHUB_RELEASES_API = 'https://api.github.com/repos/techwithrakibofficial/Amar-Taka/releases/latest';
const CURRENT_APP_VERSION = '1.0.0';

export async function fetchLatestRelease(): Promise<AppReleaseInfo | null> {
  try {
    const res = await fetch(GITHUB_RELEASES_API, {
      headers: { Accept: 'application/vnd.github.v3+json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const tagName = data.tag_name || '';
    const version = tagName.replace(/^v/i, '');

    let downloadUrl = data.html_url || '';
    if (Array.isArray(data.assets)) {
      const apkAsset = data.assets.find((a: any) => a.name?.endsWith('.apk'));
      if (apkAsset?.browser_download_url) {
        downloadUrl = apkAsset.browser_download_url;
      }
    }

    return {
      version,
      tagName,
      name: data.name || `Amar Taka v${version}`,
      notes: data.body || '',
      publishedAt: data.published_at || new Date().toISOString(),
      downloadUrl,
      htmlUrl: data.html_url || '',
    };
  } catch {
    return null;
  }
}

export async function checkForAppUpdate(): Promise<{ hasUpdate: boolean; release: AppReleaseInfo | null }> {
  const release = await fetchLatestRelease();
  if (!release) return { hasUpdate: false, release: null };
  const hasUpdate = isNewerVersion(CURRENT_APP_VERSION, release.version);
  return { hasUpdate, release };
}
