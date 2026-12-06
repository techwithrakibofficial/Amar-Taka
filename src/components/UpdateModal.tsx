import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { useEffects } from '../effects/EffectsProvider';
import { useI18n } from '../i18n/I18nProvider';
import { checkForAppUpdate } from '../updater/githubRelease';
import { recordFirstSeen, resolveUpdateUrgency } from '../updater/lifecycle';
import { checkOtaManifest } from '../updater/otaUpdater';
import type { AppReleaseInfo, UpdateUrgency } from '../updater/types';
import { DownloadIcon, ShieldIcon } from './Icons';

const FALLBACK_RELEASES_URL =
  'https://github.com/techwithrakibofficial/Amar-Taka/releases/latest';
const DAY3_BENGALI_WARNING =
  'আজকের মধ্যে আপডেট না করলে আগামীকাল থেকে পুরনো ভার্সনটি আর ব্যবহার করা যাবে না';

interface AppSecurityPluginBridge {
  installApkFromUrl?: (opts: { url: string }) => Promise<{ started?: boolean; error?: string }>;
  addListener?: (
    event: string,
    cb: (data: { progress?: number }) => void
  ) => Promise<{ remove: () => Promise<void> }>;
}

export function UpdateModal(): React.JSX.Element | null {
  const { lang } = useI18n();
  const { profile } = useEffects();
  const [release, setRelease] = useState<AppReleaseInfo | null>(null);
  const [urgency, setUrgency] = useState<UpdateUrgency>('none');
  const [dismissed, setDismissed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function runChecks() {
      await checkOtaManifest();
      const result = await checkForAppUpdate();
      if (!active || !result.hasUpdate || !result.release) return;
      const firstSeen = recordFirstSeen(result.release.tagName);
      const nextUrgency = resolveUpdateUrgency(firstSeen);
      setRelease(result.release);
      setUrgency(nextUrgency);
    }
    void runChecks();
    return () => {
      active = false;
    };
  }, []);

  // Intercept hardware/browser back navigation on mandatory 72h+ blocker
  useEffect(() => {
    if (urgency !== 'blocking') return;

    window.history.pushState(null, '', window.location.href);
    const onPopState = () => {
      window.history.pushState(null, '', window.location.href);
    };
    window.addEventListener('popstate', onPopState);

    const cap = Capacitor as unknown as {
      Plugins?: {
        App?: {
          addListener?: (
            event: string,
            cb: () => void
          ) => Promise<{ remove: () => Promise<void> }>;
        };
      };
    };
    let handlePromise: Promise<{ remove: () => Promise<void> }> | undefined;
    if (Capacitor.isNativePlatform() && cap.Plugins?.App?.addListener) {
      handlePromise = cap.Plugins.App.addListener('backButton', () => {
        // Intentionally blocked after 72h mandatory update threshold
      });
    }

    return () => {
      window.removeEventListener('popstate', onPopState);
      if (handlePromise) {
        void handlePromise.then((h) => h.remove()).catch(() => {});
      }
    };
  }, [urgency]);

  if (!release || urgency === 'none' || (dismissed && urgency !== 'blocking')) {
    return null;
  }

  const isBlocking = urgency === 'blocking';
  const isWarning = urgency === 'warning';
  const releaseUrl = release.htmlUrl || FALLBACK_RELEASES_URL;
  const apkUrl = release.downloadUrl || releaseUrl;

  const handleDownloadAndInstall = async () => {
    setDownloadError(null);
    const cap = Capacitor as unknown as {
      Plugins?: { AppSecurityPlugin?: AppSecurityPluginBridge };
    };
    const plugin = cap.Plugins?.AppSecurityPlugin;

    if (Capacitor.isNativePlatform() && plugin?.installApkFromUrl && apkUrl.endsWith('.apk')) {
      setDownloading(true);
      setProgress(5);
      let listenerRemove: (() => Promise<void>) | undefined;
      try {
        if (plugin.addListener) {
          const handle = await plugin.addListener('apkDownloadProgress', (data) => {
            if (typeof data.progress === 'number') {
              setProgress(Math.max(0, Math.min(100, data.progress)));
            }
          });
          listenerRemove = handle.remove;
        }
        const res = await plugin.installApkFromUrl({ url: apkUrl });
        if (res?.error) {
          setDownloadError(res.error);
          window.open(releaseUrl, '_blank', 'noopener,noreferrer');
        }
      } catch {
        setDownloadError(
          lang === 'bn'
            ? 'ডাউনলোড শুরু করতে সমস্যা হয়েছে। GitHub থেকে ডাউনলোড করুন।'
            : 'Download failed. Please install from GitHub Releases.'
        );
        window.open(releaseUrl, '_blank', 'noopener,noreferrer');
      } finally {
        setDownloading(false);
        if (listenerRemove) {
          void listenerRemove().catch(() => {});
        }
      }
      return;
    }

    window.open(apkUrl, '_blank', 'noopener,noreferrer');
  };

  const effectsMode = document.documentElement.dataset.effects ?? (profile.animate ? 'full' : 'off');
  const backdropBlur = effectsMode === 'full' ? 'backdrop-blur-xl' : effectsMode === 'lite' ? 'backdrop-blur-md' : '';

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-night-900/95 ${backdropBlur} p-4`}
      role="dialog"
      aria-modal="true"
      aria-label={isBlocking ? 'Mandatory App Update' : 'App Update Available'}
    >
      <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-night-800/95 p-6 text-white shadow-2xl">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-mint-400/25 bg-mint-400/10 text-mint-300">
            {isBlocking ? <ShieldIcon className="h-5 w-5" /> : <DownloadIcon className="h-5 w-5" />}
          </span>
          <div>
            <h2 className="text-base font-bold text-white">
              {isBlocking
                ? 'আপডেট বাধ্যতামূলক'
                : lang === 'bn'
                  ? `নতুন আপডেট (${release.tagName})`
                  : `Update Available (${release.tagName})`}
            </h2>
            <p className="text-[11px] text-white/50">{release.name}</p>
          </div>
        </div>

        {isWarning && (
          <div className="mb-4 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-3 text-xs font-semibold leading-relaxed text-amber-200">
            {DAY3_BENGALI_WARNING}
          </div>
        )}

        {isBlocking && (
          <div className="mb-4 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-semibold leading-relaxed text-rose-200">
            এই পুরনো ভার্সনের সময়সীমা শেষ হয়েছে। আমার টাকা ব্যবহার চালিয়ে যেতে এখনই নতুন ভার্সনটি আপডেট করুন।
          </div>
        )}

        {release.notes && (
          <div className="mb-4 max-h-28 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-[11px] leading-relaxed text-white/75 whitespace-pre-line">
            {release.notes}
          </div>
        )}

        {downloading && (
          <div className="mb-4">
            <div className="mb-1 flex justify-between text-[11px] text-mint-300">
              <span>{lang === 'bn' ? 'APK ডাউনলোড হচ্ছে...' : 'Downloading APK...'}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-mint-400 to-violet-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {downloadError && (
          <p className="mb-3 text-[11px] text-rose-300">{downloadError}</p>
        )}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadAndInstall()}
            className="w-full rounded-2xl bg-gradient-to-r from-mint-500 to-violet-500 py-3 text-xs font-bold text-white shadow-lg shadow-mint-500/20 disabled:opacity-50"
          >
            {isBlocking || lang === 'bn' ? 'এখনই আপডেট করুন' : 'Update Now'}
          </button>

          <a
            href={releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-2xl border border-white/12 bg-white/5 py-2.5 text-center text-[11px] font-medium text-white/75 hover:bg-white/10"
          >
            {lang === 'bn' ? 'GitHub Release থেকে ডাউনলোড' : 'Download from GitHub Release'}
          </a>

          {!isBlocking && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="w-full rounded-2xl py-2 text-[11px] text-white/50 hover:text-white/80"
            >
              {lang === 'bn' ? 'পরে আপডেট করব' : 'Remind Me Later'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
