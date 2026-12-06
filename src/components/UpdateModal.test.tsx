import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { EffectsProvider } from '../effects/EffectsProvider';
import { I18nProvider } from '../i18n/I18nProvider';
import { UpdateModal } from './UpdateModal';

vi.mock('../updater/otaUpdater', () => ({
  checkOtaManifest: vi.fn().mockResolvedValue(null),
}));

vi.mock('../updater/githubRelease', () => ({
  checkForAppUpdate: vi.fn().mockResolvedValue({
    hasUpdate: true,
    release: {
      version: '1.0.1',
      tagName: 'v1.0.1',
      name: 'Amar Taka v1.0.1',
      notes: 'Bug fixes and performance updates',
      publishedAt: '2026-12-06T00:00:00Z',
      downloadUrl: 'https://github.com/techwithrakibofficial/Amar-Taka/releases/download/v1.0.1/Amar-Taka-v1.0.1.apk',
      htmlUrl: 'https://github.com/techwithrakibofficial/Amar-Taka/releases/latest',
    },
  }),
}));

function renderModal() {
  return render(
    <I18nProvider>
      <EffectsProvider>
        <UpdateModal />
      </EffectsProvider>
    </I18nProvider>
  );
}

describe('UpdateModal 3-day lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows skippable modal during Days 1-2', async () => {
    localStorage.setItem('amartaka.updateFirstSeen.v1.0.1', String(Date.now() - 10 * 3600 * 1000));
    renderModal();
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    expect(screen.getByText(/Remind Me Later|পরে আপডেট করব/)).toBeInTheDocument();
  });

  it('shows exact Day 3 Bengali warning between 48h and 72h', async () => {
    localStorage.setItem('amartaka.updateFirstSeen.v1.0.1', String(Date.now() - 50 * 3600 * 1000));
    renderModal();
    await waitFor(() => {
      expect(
        screen.getByText('আজকের মধ্যে আপডেট না করলে আগামীকাল থেকে পুরনো ভার্সনটি আর ব্যবহার করা যাবে না')
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/Remind Me Later|পরে আপডেট করব/)).toBeInTheDocument();
  });

  it('shows non-dismissible mandatory blocker after 72h', async () => {
    localStorage.setItem('amartaka.updateFirstSeen.v1.0.1', String(Date.now() - 73 * 3600 * 1000));
    renderModal();
    await waitFor(() => {
      expect(screen.getByText('আপডেট বাধ্যতামূলক')).toBeInTheDocument();
    });
    expect(screen.queryByText(/Remind Me Later|পরে আপডেট করব/)).not.toBeInTheDocument();
  });
});
