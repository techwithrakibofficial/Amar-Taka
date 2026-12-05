/**
 * Capacitor plugin bridge for Android biometric authentication.
 * Provides a typed JS interface to the native AppSecurityPlugin.
 */

import { Capacitor } from '@capacitor/core';

export interface BiometricResult {
  available: boolean;
  success?: boolean;
  error?: string;
}

/** Check if biometric authentication is available on the device. */
export async function isBiometricAvailable(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const plugin = (Capacitor as any).Plugins?.AppSecurityPlugin;
    if (!plugin) return false;
    const result = await plugin.isBiometricAvailable();
    return result?.available === true;
  } catch {
    return false;
  }
}

/** Trigger biometric authentication. */
export async function authenticateBiometric(
  title: string,
  subtitle: string
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const plugin = (Capacitor as any).Plugins?.AppSecurityPlugin;
    if (!plugin) return false;
    const result = await plugin.authenticateBiometric({ title, subtitle });
    return result?.success === true;
  } catch {
    return false;
  }
}

/** Open Android Notification Access Settings. */
export async function openNotificationAccessSettings(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const plugin = (Capacitor as any).Plugins?.AppSecurityPlugin;
    if (plugin?.openNotificationAccessSettings) {
      await plugin.openNotificationAccessSettings();
    }
  } catch {
    // Ignore native errors; the user will manually navigate if needed.
  }
}

/** Check if notification listener access is granted. */
export async function isNotificationAccessGranted(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const plugin = (Capacitor as any).Plugins?.AppSecurityPlugin;
    if (!plugin) return false;
    const result = await plugin.isNotificationAccessGranted();
    return result?.granted === true;
  } catch {
    return false;
  }
}

/** Get pending parsed transactions from the native listener. */
export async function getPendingParsedTransactions(): Promise<any[]> {
  if (!Capacitor.isNativePlatform()) return [];
  try {
    const plugin = (Capacitor as any).Plugins?.AppSecurityPlugin;
    if (!plugin?.getPendingParsedTransactions) return [];
    const result = await plugin.getPendingParsedTransactions();
    return result?.transactions ?? [];
  } catch {
    return [];
  }
}

/** Clear pending parsed transactions. */
export async function clearPendingParsedTransactions(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const plugin = (Capacitor as any).Plugins?.AppSecurityPlugin;
    if (plugin?.clearPendingTransactions) {
      await plugin.clearPendingTransactions();
    }
  } catch {
    // Ignore.
  }
}
