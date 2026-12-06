import React, { useCallback, useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import {
  isBiometricAvailable,
  authenticateBiometric,
} from '../security/capacitorBiometric';
import {
  isPinConfigured,
  verifyPin,
  isLockedOut,
  getRemainingLockoutSeconds,
  autoLockTimeoutMinutes,
  parseAutoLockTimeout,
} from '../security/appLock';
import { LockIcon } from './Icons';

interface AppLockGateProps {
  children: React.ReactNode;
}

const PIN_LENGTH = 4;

export function AppLockGate({ children }: AppLockGateProps): React.JSX.Element {
  const { lang } = useI18n();
  const hasPin = isPinConfigured();
  const [isLocked, setIsLocked] = useState<boolean>(() => isPinConfigured());
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [bioAvailable, setBioAvailable] = useState<boolean>(false);
  const [lockoutRemaining, setLockoutRemaining] = useState<number>(() => getRemainingLockoutSeconds());

  useEffect(() => {
    let mounted = true;
    isBiometricAvailable().then((avail) => {
      if (mounted) setBioAvailable(avail);
    }).catch(() => {
      if (mounted) setBioAvailable(false);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (lockoutRemaining <= 0) return;
    const timer = setInterval(() => {
      setLockoutRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutRemaining]);

  useEffect(() => {
    let hiddenAt = 0;
    const onVisibilityChange = () => {
      if (!isPinConfigured()) return;
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
      } else if (document.visibilityState === 'visible' && hiddenAt > 0) {
        const rawTimeout = localStorage.getItem('amartaka.autoLockTimeout') ?? '5 min';
        const timeoutMins = autoLockTimeoutMinutes(parseAutoLockTimeout(rawTimeout));
        const elapsed = Date.now() - hiddenAt;
        if (elapsed >= timeoutMins * 60 * 1000) {
          setIsLocked(true);
          setPin('');
          setError(null);
          setLockoutRemaining(getRemainingLockoutSeconds());
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const handleBiometric = useCallback(async () => {
    if (!bioAvailable) return;
    try {
      const title = lang === 'bn' ? 'আমার টাকা আনলক করুন' : 'Unlock Amar Taka';
      const subtitle = lang === 'bn' ? 'বায়োমেট্রিক দিয়ে যাচাই করুন' : 'Verify with biometric';
      const success = await authenticateBiometric(title, subtitle);
      if (success) {
        setIsLocked(false);
        setPin('');
        setError(null);
      } else {
        setError(lang === 'bn' ? 'বায়োমেট্রিক যাচাই ব্যর্থ হয়েছে।' : 'Biometric authentication failed.');
      }
    } catch {
      setError(lang === 'bn' ? 'বায়োমেট্রিক কাজ করছে না।' : 'Biometric error.');
    }
  }, [bioAvailable, lang]);

  useEffect(() => {
    if (isLocked && bioAvailable && lockoutRemaining === 0) {
      handleBiometric();
    }
  }, [isLocked, bioAvailable, lockoutRemaining, handleBiometric]);

  const handleKeyPress = (digit: string) => {
    if (lockoutRemaining > 0 || pin.length >= PIN_LENGTH) return;
    const next = pin + digit;
    setPin(next);
    setError(null);
    if (next.length === PIN_LENGTH) {
      verifyPin(next).then((valid) => {
        if (valid) {
          setIsLocked(false);
          setPin('');
          setError(null);
        } else {
          setPin('');
          if (isLockedOut()) {
            setLockoutRemaining(getRemainingLockoutSeconds());
          } else {
            setError(lang === 'bn' ? 'ভুল পিন। আবার চেষ্টা করুন।' : 'Wrong PIN. Try again.');
          }
        }
      });
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin((prev) => prev.slice(0, -1));
      setError(null);
    }
  };

  if (!hasPin || !isLocked) {
    return <>{children}</>;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-900/95 backdrop-blur-xl px-4 select-none">
      <div className="w-full max-w-xs p-6 rounded-3xl border border-white/15 bg-night-800/90 text-white shadow-2xl flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-mint-400/10 border border-mint-400/20 flex items-center justify-center mb-3">
          <LockIcon className="w-6 h-6 text-mint-400" />
        </div>

        <h2 className="text-xl font-bold mb-1 text-center">
          {lang === 'bn' ? 'আমার টাকা আনলক করুন' : 'Unlock Amar Taka'}
        </h2>

        <p className="text-xs text-white/60 mb-6 text-center">
          {lockoutRemaining > 0
            ? (lang === 'bn' ? `${lockoutRemaining} সেকেন্ড অপেক্ষা করুন` : `Wait ${lockoutRemaining}s before retrying`)
            : (lang === 'bn' ? 'সুরক্ষার জন্য ৪ ডিজিটের পিন লিখুন' : 'Enter 4-digit PIN to unlock')}
        </p>

        {error && (
          <div className="mb-4 w-full text-center py-2 px-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <div className="flex gap-4 mb-8">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <span
              key={i}
              className={`inline-block w-5 h-5 rounded-full border transition-all ${
                i < pin.length
                  ? 'bg-mint-400 border-mint-300 scale-110 shadow-sm shadow-mint-400/50'
                  : 'bg-white/10 border-white/20'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3 w-full mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, idx) => (
            <button
              key={idx}
              type="button"
              disabled={lockoutRemaining > 0 || (!k && k !== '0')}
              onClick={() => {
                if (k === '⌫') handleDelete();
                else if (k) handleKeyPress(k);
              }}
              className={`h-12 rounded-2xl border border-white/10 bg-white/5 text-lg font-mono font-bold transition-all active:scale-95 disabled:opacity-20 ${
                !k ? 'invisible' : 'hover:bg-white/10'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {bioAvailable && (
          <button
            type="button"
            onClick={handleBiometric}
            className="mt-2 text-xs text-mint-300 hover:text-mint-200 underline"
          >
            {lang === 'bn' ? 'ফিঙ্গারপ্রিন্ট দিয়ে আনলক করুন' : 'Unlock with Biometric'}
          </button>
        )}
      </div>
    </div>
  );
}

export default AppLockGate;
