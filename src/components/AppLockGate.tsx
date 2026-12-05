/** AppLockGate — full-screen Glassmorphism overlay for PIN + biometric unlock.
 *
 * Bilingual BN/EN, respects EffectsProvider Full/Lite/Off modes via CSS data-effects.
 * Locks on cold launch and on background resume after auto-lock timeout.
 * Integrates with Capacitor AppSecurityPlugin (isBiometricAvailable, authenticateBiometric)
 * and Web Crypto PIN hashing.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useI18n } from '../i18n/I18nProvider';
import {
  isBiometricAvailable as pluginIsBiometricAvailable,
  authenticateBiometric as pluginAuthenticateBiometric,
} from '../security/capacitorBiometric';
import {
  hashPin,
  loadSalt,
  generateDeviceSalt,
  storeSalt,
  setStoredPinHash,
  verifyPin,
  loadAppLockState,
  saveAppLockState,
  setLockedState,
  isInLockout,
  getRemainingLockoutTime,
  parseAutoLockTimeout,
} from '../security/appLock';
import { LockIcon, KeyIcon, PhoneIcon, MailIcon } from '../components/Icons';

type PinFlowState = 'setup' | 'verify' | 'enter' | 'change' | 'disable' | 'success' | 'locked';

type AppLockGateProps = {
  /** Called once the user is unlocked (or no lock configured). */
  onUnlock: () => void;
  /** Preferred auto-lock timeout in minutes. Default 5 min. */
  autoLockTimeoutMinutes?: number;
};

const PIN_LENGTH = 4;

/** Simple tap haptic on supported devices. */
function haptic(): void {
  try {
    window.navigator.vibrate?.(30);
  } catch {
    // ignore
  }
}

/** Wait helper used for lockout countdown. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function AppLockGate({
  onUnlock,
  autoLockTimeoutMinutes = 5,
}: AppLockGateProps) {
  const { t, lang } = useI18n();
  const [flowState, setFlowState] = useState<PinFlowState>('enter');
  const [pinCode, setPinCode] = useState<string>('');
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number | null>(null);
  const [pinHashExists, setPinHashExists] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const pinCodeRef = useRef<string>(pinCode);
  const confirmPinRef = useRef<string>(confirmPin);

  const autoLockTimeoutMs = autoLockTimeoutMinutes * 60 * 1000;

  /** Check if PIN is configured */
  const isPinConfigured = Boolean(localStorage.getItem('amartaka.pinHash'));

  useEffect(() => {
    pinCodeRef.current = pinCode;
    confirmPinRef.current = confirmPin;
  }, [pinCode, confirmPin]);

  /** Clear error after a few seconds */
  const clearError = useCallback(() => {
    if (error) {
      setTimeout(() => setError(null), 3000);
    }
  }, [error]);

  /** Biometric availability check */
  useEffect(() => {
    async function checkBiometric() {
      try {
        const available = await pluginIsBiometricAvailable();
        setBiometricAvailable(available);
      } catch {
        setBiometricAvailable(false);
      }
    }
    checkBiometric();
  }, []);

  /** Load initial lock state */
  useEffect(() => {
    const lockState = loadAppLockState();
    setPinHashExists(isPinConfigured);
    setIsLocked(lockState.locked);

    // Handle lockout timer
    if (isInLockout()) {
      const remaining = getRemainingLockoutTime();
      setLockoutSeconds(remaining ?? null);
      setFlowState('locked');
    }
  }, []);

  /** Auto-lock on background resume */
  useEffect(() => {
    let lastVisibleTime = Date.now();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const elapsed = Date.now() - lastVisibleTime;
        const shouldLock =
          isPinConfigured &&
          elapsed >= autoLockTimeoutMs &&
          autoLockTimeoutMinutes > 0;
        if (shouldLock) {
          setFlowState('enter');
          setIsLocked(true);
          setLockedState(true);
        }
      } else {
        lastVisibleTime = Date.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Also listen for Capacitor appStateChange if available
    const capWindow = window as Window & {
      webkit?: { handlers?: { [key: string]: () => void } };
      Capacitor?: { addListener?: (event: string, cb: () => void) => void };
    };

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoLockTimeoutMinutes]);

  /** Lockout countdown */
  useEffect(() => {
    if (!lockoutSeconds) return;

    const interval = setInterval(() => {
      setLockoutSeconds((current) => {
        if (!current || current <= 1) {
          setFlowState('enter');
          setIsLocked(false);
          return null;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  /** Build PIN input dots */
  const pinDots = useMemo(() => {
    const dots: JSX.Element[] = [];
    for (let i = 0; i < PIN_LENGTH; i++) {
      dots.push(
        <span
          key={i}
          className={`inline-block w-6 h-6 rounded-full bg-white/[0.08] border border-white/12 ${
            i < pinCode.length ? 'bg-mint-400/20 text-mint-300' : 'text-white/20'
          } flex items-center justify-center text-[16px] font-mono transition-colors active:bg-white/12`}
        >
          {i < pinCode.length ? '●' : ''}
        </span>
      );
    }
    return dots;
  }, [pinCode.length]);

  /** Determine bilingual labels based on current flow */
  const flowConfig = useMemo(() => {
    const base = lang === 'bn' ? {} : {};
    switch (flowState) {
      case 'setup':
        return {
          title: lang === 'bn' ? 'পিন সেটআপ করুন' : 'Set Up 4-Digit PIN',
          subtitle:
            lang === 'bn'
              ? 'অ্যাপ লক করার জন্য একটি ৪ অঙ্কের পিন তৈরি করুন।'
              : 'Create a 4-digit PIN to lock the app.',
          confirm: lang === 'bn' ? 'পিন নিশ্চিত করুন' : 'Confirm PIN',
          button: lang === 'bn' ? 'সেভ করুন' : 'Save',
          cancel: lang === 'bn' ? 'বাতিল করুন' : 'Cancel',
        };
      case 'verify':
        return {
          title: lang === 'bn' ? 'পিন যাচাই করুন' : 'Verify PIN',
          subtitle:
            lang === 'bn'
              ? 'আপনার পিনটি আবার লিখুন।'
              : 'Enter your PIN again.',
          confirm: '',
          button: lang === 'bn' ? 'যাচাই করুন' : 'Verify',
          cancel: lang === 'bn' ? 'বাতিল করুন' : 'Cancel',
        };
      case 'enter':
        return {
          title: lang === 'bn' ? 'অ্যাপ বন্ধ করুন' : 'App Lock',
          subtitle:
            lang === 'bn' ? 'আপনার পিনটি লিখুন যাতে চালু করতে পারেন।' : 'Enter your PIN to unlock.',
          confirm: '',
          button: lang === 'bn' ? 'অনলক করুন' : 'Unlock',
          cancel: lang === 'bn' ? 'বাতিল করুন' : 'Cancel',
        };
      case 'change':
        return {
          title: lang === 'bn' ? 'পিন পরিবর্তন করুন' : 'Change PIN',
          subtitle:
            lang === 'bn'
              ? 'নতুন ৪ অঙ্কের পিন সেট করুন।'
              : 'Set your new 4-digit PIN.',
          confirm: lang === 'bn' ? 'নতুন পিন নিশ্চিত করুন' : 'Confirm New PIN',
          button: lang === 'bn' ? 'পরিবর্তন করুন' : 'Change',
          cancel: lang === 'bn' ? 'বাতিল করুন' : 'Cancel',
        };
      case 'disable':
        return {
          title: lang === 'bn' ? 'অ্যাপ লক বন্ধ করুন' : 'Disable App Lock',
          subtitle:
            lang === 'bn'
              ? 'পিন লিখে এপ্লিকেশন লক বন্ধ করুন।'
              : 'Enter your PIN to disable the app lock.',
          confirm: '',
          button: lang === 'bn' ? 'বন্ধ করুন' : 'Disable',
          cancel: lang === 'bn' ? 'বাতিল করুন' : 'Cancel',
        };
      case 'locked':
        return {
          title: lang === 'bn' ? 'অতিরিক্ত চেষ্টা' : 'Too Many Attempts',
          subtitle:
            lang === 'bn'
              ? `অনুগ্রহ করে ${lockoutSeconds} সেকেন্ড অপেক্ষা করুন।`
              : `Please wait ${lockoutSeconds} seconds before trying again.`,
          confirm: '',
          button: '',
          cancel: '',
        };
      case 'success':
        return {
          title: lang === 'bn' ? 'সফল!' : 'Success!',
          subtitle:
            lang === 'bn' ? 'পিন সফলভাবে সেট করা হয়েছে।' : 'PIN set successfully.',
          confirm: '',
          button: lang === 'bn' ? 'চালু করুন' : 'Continue',
          cancel: '',
        };
      default:
        return {
          title: lang === 'bn' ? 'পিন লিখুন' : 'Enter PIN',
          subtitle: lang === 'bn' ? 'আপনার পিনটি লিখুন।' : 'Enter your PIN.',
          confirm: '',
          button: lang === 'bn' ? 'অনলক করুন' : 'Unlock',
          cancel: lang === 'bn' ? 'বাতিল করুন' : 'Cancel',
        };
    }
  }, [flowState, lang, lockoutSeconds]);

  /** Handle PIN input via numeric buttons only (no keyboard typing) */
  const handleDigitPress = useCallback(
    (digit: string) => {
      if (pinCode.length >= PIN_LENGTH) return;
      haptic();
      setPinCode(pinCode + digit);
      setError(null);
    },
    [pinCode.length]
  );

  const handleDelete = useCallback(() => {
    if (pinCode.length === 0) return;
    haptic();
    setPinCode(pinCode.slice(0, -1));
    setError(null);
  }, [pinCode.length]);

  const clearPin = useCallback(() => {
    setPinCode('');
    setError(null);
  }, []);

  /** Submit PIN based on current flow */
  const handleSubmit = useCallback(async () => {
    if (pinCode.length < PIN_LENGTH) {
      setError(lang === 'bn' ? 'দয়াদেশ ক্রীDecimal ৪টি ডিজিট দিন' : 'Please enter all 4 digits');
      return;
    }

    const pinValue = pinCode;

    switch (flowState) {
      case 'setup': {
        // Store PIN as setup, move to verify
        setConfirmPin(pinValue);
        setPinCode('');
        setFlowState('verify');
        break;
      }
      case 'verify': {
        if (confirmPin !== pinValue) {
          setError(lang === 'bn' ? 'পিন মেলেনি। আবার চেষ্টা করুন।' : 'PINs do not match.');
          setPinCode('');
          return;
        }
        // Generate salt if not exists
        let salt = loadSalt();
        if (!salt) {
          salt = generateDeviceSalt();
          storeSalt(salt);
        }
        try {
          const hashed = await hashPin(pinValue, salt);
          await setStoredPinHash(hashed);
          setPinHashExists(true);
          setIsLocked(false);
          setFlowState('success');
          setLockedState(false);
        } catch {
          setError(lang === 'bn' ? 'পিন সেট করতে সমস্যা হ Northeast' : 'Error setting PIN.');
        }
        break;
      }
      case 'enter': {
        if (isInLockout()) {
          setError(lang === 'bn' ? 'অতিরিক্ত চেষ্টার timeout' : 'Too many attempts. Try again later.');
          return;
        }
        const valid = await verifyPin(pinValue);
        if (valid) {
          setIsLocked(false);
          setFlowState('enter');
          setLockedState(false);
          onUnlock();
          setPinCode('');
          setError(null);
        } else {
          setError(lang === 'bn' ? 'ভুল পিন। আবার চেষ্টা করুন।' : 'Wrong PIN. Try again.');
          setPinCode('');
        }
        break;
      }
      case 'change': {
        // Change PIN - first verify current
        const salt = loadSalt();
        if (!salt) {
          setError(lang === 'bn' ? 'ব bermuda' : 'No PIN configured.');
          return;
        }
        const currentHashed = await hashPin(pinValue, salt);
        if (currentHashed !== localStorage.getItem('amartaka.pinHash')) {
          setError(lang === 'bn' ? 'বর্তমান পিন ভুল।' : 'Current PIN incorrect.');
          setPinCode('');
          return;
        }
        // Move to confirm new PIN
        setConfirmPin(pinValue);
        setPinCode('');
        setFlowState('verify'); // reuse verify flow for confirmation
        setFlowState('setup'); // actually setup for new PIN
        break;
      }
      case 'disable': {
        const valid = await verifyPin(pinValue);
        if (valid) {
          try {
            localStorage.removeItem('amartaka.pinHash');
            localStorage.removeItem('amartaka.pinSalt');
            localStorage.removeItem('amartaka.pinWrongAttempts');
            localStorage.removeItem('amartaka.pinLockoutExpires');
            setPinHashExists(false);
            setIsLocked(false);
            setFlowState('enter');
            setLockedState(false);
            onUnlock();
          } catch {
            setError(lang === 'bn' ? 'লক বন্ধ করতে সমস্যা হ Northeast' : 'Error disabling lock.');
          }
        } else {
          setError(lang === 'bn' ? 'ভুল পিন। আবার চেষ্টা করুন।' : 'Wrong PIN. Try again.');
          setPinCode('');
        }
        break;
      }
    }
  }, [flowState, pinCode, confirmPin, lang, onUnlock]);

  /** Biometric authenticate */
  const handleBiometricAuth = useCallback(async () => {
    if (!biometricAvailable) return;
    try {
      const title = lang === 'bn' ? 'অ্যাপ অনলক করুন' : 'Unlock App';
      const subtitle = lang === 'bn' ? 'একবার ফিঙ্গারপ্রিন্ট বা ফেস যাচাই করুন।' : 'Verify with fingerprint or face once.';
      const success = await pluginAuthenticateBiometric(title, subtitle);
      if (success) {
        setIsLocked(false);
        setFlowState('enter');
        setLockedState(false);
        onUnlock();
        setError(null);
      } else {
        setError(lang === 'bn' ? 'বায়োমেট্রিক যাচাই ব্যর্থ।' : 'Biometric authentication failed.');
      }
    } catch {
      setError(lang === 'bn' ? 'বায়োমেট্রিক সাপোর্ট নেই।' : 'Biometric not available.');
    }
  }, [biometricAvailable, lang, onUnlock]);

  /** Bypass if no PIN configured yet - offer setup */
  useEffect(() => {
    if (!pinHashExists && flowState !== 'setup' && flowState !== 'success') {
      setFlowState('setup');
      setIsLocked(true);
    }
  }, [pinHashExists, flowState]);

  // Effects-aware classes
  const dataEffects = document.documentElement.dataset.effects ?? 'full';
  const isFull = dataEffects === 'full';
  const isLite = dataEffects === 'lite';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-night-900/[0.95] backdrop-blur-${isFull ? 24 : isLite ? 12 : 0} -sx-100 -sy-100 transition-colors duration-300`}
      style={{ backdropFilter: `blur(${isFull ? 24 : isLite ? 12 : 0}px)` }}
      role="dialog"
      aria-modal="true"
      aria-label={flowConfig.title}
    >
      {/* Ambient subtle glow behind the gate */}
      <div
        className="absolute inset-0 -z-1"
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(75, 227, 176, 0.06) 0%, rgba(5, 7, 26, 0.95) 70%)`,
        }}
      />
      <div
        className={`max-w-xs w-full p-6 rounded-3xl border border-white/${isFull ? 20 : 12} bg-night-800/90 text-white shadow-2xl ${isFull ? 'shadow-mint-400/10' : ''} ${dataEffects === 'off' ? 'bg-night-800' : ''}`}
      >
        <div className="flex items-center gap-2 mb-2">
          <LockIcon className="h-5 w-5 text-mint-400" />
          <h2 className="text-xl font-semibold">{flowConfig.title}</h2>
        </div>

        <p className="mb-6 text-white/60 text-[13px] leading-relaxed">
          {flowConfig.subtitle}
        </p>

        {error ? (
          <div
            className="mb-4 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[11.5px] text-rose-300 flex items-center gap-2 animate-pulse"
            role="alert"
          >
            <span>⚠️</span>
            {error}
          </div>
        ) : null}

        {/* Lockout countdown */}
        {flowState === 'locked' && lockoutSeconds && (
          <div className="mb-6 text-center">
            <div className="text-[28px] font-bold text-mint-400 font-mono mb-2">
              {lockoutSeconds}s
            </div>
            <p className="text-[11px] text-white/40 mb-4">
              {lang === 'bn' ? 'অনুগ্রহ করে অপেক্ষা করুন।' : 'Please wait.'}
            </p>
            <button
              type="button"
              onClick={() => setFlowState('enter')}
              disabled
              className="w-full rounded-xl px-4 py-2 text-[11px] font-semibold text-white/40 bg-white/5 disabled:opacity-50 cursor-not-allowed"
            >
              {t('common.close')}
            </button>
          </div>
        )}

        {/* PIN entry dots */}
        <div className="flex justify-center gap-2 mb-4">
          {pinDots}
        </div>

        {/* PIN numeric keypad */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key) => (
            <button
              key={key}
              type="button"
              disabled={!key && key !== '0'}
              onClick={() => (key === '⌫' ? handleDelete() : handleDigitPress(key))}
              className={`h-12 rounded-xl border border-white/10 bg-white/${isFull ? 10 : 4} ${dataEffects === 'off' ? 'bg-white/[0.04]' : ''} text-white font-mono text-xl transition-colors active:scale-[0.95] ${key === '⌫' ? 'text-white/40 hover:text-white' : 'hover:bg-white/10'}`}
            >
              {key === '⌫' ? <span>⌫</span> : key}
            </button>
          ))}
        </div>

        {/* Biometric option */}
        {biometricAvailable && flowState === 'enter' && (
          <div className="mb-4 border-t border-white/8 pt-4">
            <button
              type="button"
              onClick={handleBiometricAuth}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/6 px-3 py-2.5 text-[11.5px] font-semibold text-mint-300 hover:bg-white/10 transition-colors"
            >
              {lang === 'bn' ? 'ফিঙ্গারপ্রিন্ট / ফেসে অনলক করুন' : 'Unlock with Fingerprint / Face'}
            </button>
          </div>
        )}

        {/* PIN change/disable flow fields */}
        {flowState === 'setup' && (
          <div className="mb-4 text-center">
            <p className="text-[10px] text-white/40 mb-2">
              {flowConfig.confirm || lang === 'bn' ? 'নতুন পিন নিশ্চিত করুন' : 'Confirm new PIN'}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              clearPin();
              setFlowState('enter');
            }}
            disabled={flowState === 'locked'}
            className="flex-1 rounded-xl border border-white/12 bg-white/6 px-4 py-2.5 text-[11.5px] font-semibold text-white/50 hover:bg-white/10 transition-colors disabled:opacity-40"
          >
            {flowConfig.cancel || t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              pinCode.length < PIN_LENGTH ||
              (flowState === 'setup' && pinCode.length < PIN_LENGTH) ||
              flowState === 'locked'
            }
            className={`flex-1 rounded-xl bg-gradient-to-r from-mint-500 to-violet-400 px-4 py-2.5 text-[11.5px] font-bold text-white shadow-lg shadow-mint-400/20 transition-all active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {flowConfig.button || t('common.save')}
          </button>
        </div>

        {/* Setup complete note */}
        {isSetupComplete && (
          <div className="mt-4 p-3 rounded-xl border border-mint-400/20 bg-mint-400/8 text-mint-300 text-[11px]">
            {lang === 'bn' ? 'পিন সফলভাবে সেট করা হয়েছে। এখন থেকে অ্যাপ লক করা থাকবে।' : 'PIN set successfully. App will remain locked until unlocked.'}
          </div>
        )}
      </div>
    </div>
  );
}

export default AppLockGate;