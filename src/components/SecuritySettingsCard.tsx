import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { useLedger } from '../data/LedgerProvider';
import { GlassCard } from './GlassCard';
import { Reveal } from './Reveal';
import { LockIcon, ShieldIcon, CheckIcon } from './Icons';
import {
  isPinConfigured,
  disablePin,
  setPinHash,
  loadOrCreateSalt,
  getStoredAutoLockTimeout,
  setStoredAutoLockTimeout,
  isBiometricEnabled,
  setBiometricEnabled,
} from '../security/appLock';
import type { AutoLockTimeout } from '../security/appLock';
import {
  isBiometricAvailable,
  isNotificationAccessGranted,
  openNotificationAccessSettings,
} from '../security/capacitorBiometric';
import { parseSmsMessage } from '../domain/smsParser';
import type { ParsedSmsTransaction } from '../domain/smsParser';

export function SecuritySettingsCard() {
  const { t } = useI18n();
  const { addTransaction, state } = useLedger();

  const [hasPin, setHasPin] = useState(isPinConfigured());
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(isBiometricEnabled());
  const [autoLock, setAutoLock] = useState<AutoLockTimeout>(getStoredAutoLockTimeout());

  const [notifGranted, setNotifGranted] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [showPinSetupModal, setShowPinSetupModal] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [parsedTx, setParsedTx] = useState<ParsedSmsTransaction | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    isBiometricAvailable().then(setBioAvailable).catch(() => setBioAvailable(false));
    isNotificationAccessGranted().then(setNotifGranted).catch(() => setNotifGranted(false));
  }, []);

  const handleSavePin = async () => {
    if (newPin.length !== 4) return;
    const salt = await loadOrCreateSalt();
    await setPinHash(newPin, salt);
    setHasPin(true);
    setNewPin('');
    setShowPinSetupModal(false);
    setStatusMsg(t('settings.pinSetSuccess'));
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleDisablePin = async () => {
    await disablePin();
    setHasPin(false);
    setStatusMsg(t('settings.pinDisabledSuccess'));
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleBioToggle = () => {
    const next = !bioEnabled;
    setBiometricEnabled(next);
    setBioEnabled(next);
  };

  const handleAutoLockChange = (val: AutoLockTimeout) => {
    setStoredAutoLockTimeout(val);
    setAutoLock(val);
  };

  const handleParseSms = (text: string) => {
    setPastedText(text);
    const result = parseSmsMessage(text);
    setParsedTx(result);
  };

  const handleAddToLedger = () => {
    if (!parsedTx) return;
    const defaultCat = state.customCategories[0]?.id || 'cat_other';
    addTransaction({
      type: parsedTx.type,
      amount: parsedTx.amount / 100,
      categoryId: defaultCat,
      recurrence: 'none',
      note: `${parsedTx.provider}: ${parsedTx.trxId || parsedTx.note || ''}`,
      date: parsedTx.date || new Date().toISOString().slice(0, 10),
    });
    setStatusMsg(t('settings.addedToLedger'));
    setParsedTx(null);
    setPastedText('');
    setShowSmsModal(false);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  return (
    <>
      <Reveal delay={0.25}>
        <GlassCard className="p-4 sm:p-5 mb-4">
          <div className="flex items-start gap-2.5 mb-4">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-mint-400/25 bg-mint-400/10 text-mint-300">
              <ShieldIcon className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-[13px] font-semibold text-white">{t('settings.security')}</h3>
              <p className="mt-0.5 text-[10.5px] text-white/40">{t('settings.securityHint')}</p>
            </div>
          </div>

          {statusMsg && (
            <div className="mb-3 py-2 px-3 rounded-xl bg-mint-500/15 border border-mint-500/30 text-mint-300 text-xs flex items-center gap-2">
              <CheckIcon className="w-4 h-4" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <div>
                <span className="text-white/80 font-medium">{t('settings.pinLock')}</span>
                <p className="text-[10px] text-white/40">
                  {hasPin ? t('settings.pinConfigured') : t('settings.pinNotConfigured')}
                </p>
              </div>
              {hasPin ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPinSetupModal(true)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white/80 text-[11px]"
                  >
                    {t('settings.changePin')}
                  </button>
                  <button
                    type="button"
                    onClick={handleDisablePin}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 text-[11px]"
                  >
                    {t('settings.disablePin')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPinSetupModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-mint-500 text-white font-semibold text-[11px]"
                >
                  {t('settings.setPin')}
                </button>
              )}
            </div>

            {bioAvailable && (
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <span className="text-white/80 font-medium">{t('settings.biometricUnlock')}</span>
                  <p className="text-[10px] text-white/40">{t('settings.biometricHint')}</p>
                </div>
                <button
                  type="button"
                  onClick={handleBioToggle}
                  className={`w-10 h-6 rounded-full transition-colors relative ${bioEnabled ? 'bg-mint-500' : 'bg-white/10'}`}
                >
                  <span className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${bioEnabled ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-white/80 font-medium">{t('settings.autoLock')}</span>
              <select
                value={autoLock}
                onChange={(e) => handleAutoLockChange(e.target.value as AutoLockTimeout)}
                className="bg-night-800 border border-white/15 rounded-lg px-2 py-1 text-white/80 text-[11px]"
              >
                <option value="immediate">{t('settings.autoLockImmediate')}</option>
                <option value="1 min">{t('settings.autoLock1m')}</option>
                <option value="5 min">{t('settings.autoLock5m')}</option>
                <option value="off">{t('settings.autoLockOff')}</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <span className="text-white/80 font-medium">{t('settings.autoTracker')}</span>
                <p className="text-[10px] text-white/40">{t('settings.autoTrackerHint')}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${
                  notifGranted ? 'bg-mint-500/20 text-mint-300' : 'bg-white/10 text-white/70 hover:bg-white/15'
                }`}
              >
                {notifGranted ? t('settings.autoTrackerGranted') : t('settings.autoTrackerEnable')}
              </button>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowSmsModal(true)}
                className="w-full py-2.5 rounded-xl border border-white/12 bg-white/5 hover:bg-white/10 text-mint-300 font-semibold text-xs flex items-center justify-center gap-2"
              >
                <span>💬</span>
                <span>{t('settings.manualSms')}</span>
              </button>
            </div>
          </div>
        </GlassCard>
      </Reveal>

      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-900/90 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-night-800 p-6 text-white shadow-2xl">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <ShieldIcon className="w-5 h-5 text-mint-400" />
              <span>{t('settings.privacyDisclosureTitle')}</span>
            </h3>
            <p className="text-xs text-white/70 leading-relaxed mb-6">
              {t('settings.privacyDisclosureBody')}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/60 text-xs font-semibold"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPrivacyModal(false);
                  openNotificationAccessSettings();
                }}
                className="flex-1 py-2.5 rounded-xl bg-mint-500 text-white text-xs font-bold"
              >
                {t('settings.privacyAgree')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPinSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-900/90 backdrop-blur-md p-4">
          <div className="w-full max-w-xs rounded-3xl border border-white/15 bg-night-800 p-6 text-white shadow-2xl text-center">
            <LockIcon className="w-8 h-8 text-mint-400 mx-auto mb-2" />
            <h3 className="text-base font-bold mb-1">{t('settings.setPin')}</h3>
            <p className="text-xs text-white/50 mb-4">{t('settings.securityHint')}</p>
            <input
              type="password"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full text-center tracking-[1em] text-2xl font-mono py-2.5 rounded-xl bg-night-900 border border-white/20 mb-6 text-white outline-none focus:border-mint-400"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setShowPinSetupModal(false); setNewPin(''); }}
                className="flex-1 py-2 rounded-xl bg-white/10 text-white/60 text-xs"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={newPin.length !== 4}
                onClick={handleSavePin}
                className="flex-1 py-2 rounded-xl bg-mint-500 font-bold text-white text-xs disabled:opacity-40"
              >
                {t('common.save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSmsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-900/90 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-night-800 p-6 text-white shadow-2xl">
            <h3 className="text-base font-bold mb-1">{t('settings.manualSms')}</h3>
            <p className="text-xs text-white/50 mb-3">{t('settings.manualSmsHint')}</p>
            <textarea
              rows={4}
              value={pastedText}
              onChange={(e) => handleParseSms(e.target.value)}
              placeholder={t('settings.pasteSms')}
              className="w-full rounded-xl bg-night-900 border border-white/15 p-3 text-xs text-white outline-none focus:border-mint-400 mb-3 resize-none"
            />
            {parsedTx ? (
              <div className="p-3 rounded-xl bg-mint-500/10 border border-mint-500/20 text-xs space-y-1 mb-4">
                <div className="font-semibold text-mint-300">{t('settings.parsedDetails')}</div>
                <div className="text-white/80">{t('settings.provider')}: <span className="font-mono text-white">{parsedTx.provider}</span></div>
                <div className="text-white/80">{t('settings.amount')}: <span className="font-bold text-mint-400 font-mono">৳{(parsedTx.amount / 100).toFixed(2)}</span></div>
                <div className="text-white/80">{t('settings.type')}: <span className="uppercase text-white">{parsedTx.type}</span></div>
                {parsedTx.trxId && (
                  <div className="text-white/80">{t('settings.trxId')}: <span className="font-mono text-white">{parsedTx.trxId}</span></div>
                )}
              </div>
            ) : pastedText.trim() ? (
              <p className="text-[11px] text-rose-300 mb-3">{t('settings.cannotParseSms')}</p>
            ) : null}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setShowSmsModal(false); setPastedText(''); setParsedTx(null); }}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/60 text-xs font-semibold"
              >
                {t('common.close')}
              </button>
              <button
                type="button"
                disabled={!parsedTx}
                onClick={handleAddToLedger}
                className="flex-1 py-2.5 rounded-xl bg-mint-500 text-white text-xs font-bold disabled:opacity-40"
              >
                {t('settings.addToLedger')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
