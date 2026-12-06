package com.techsomadhan.amartaka;

import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.fragment.app.FragmentActivity;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.Executor;

@CapacitorPlugin(name = "AppSecurityPlugin")
public class AppSecurityPlugin extends Plugin {

    @PluginMethod
    public void isBiometricAvailable(PluginCall call) {
        BiometricManager bm = BiometricManager.from(getContext());
        int canAuth = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG | BiometricManager.Authenticators.BIOMETRIC_WEAK);
        JSObject ret = new JSObject();
        ret.put("available", canAuth == BiometricManager.BIOMETRIC_SUCCESS);
        call.resolve(ret);
    }

    @PluginMethod
    public void authenticateBiometric(PluginCall call) {
        String title = call.getString("title", "Unlock Amar Taka");
        String subtitle = call.getString("subtitle", "Authenticate with biometric");

        getActivity().runOnUiThread(() -> {
            try {
                FragmentActivity activity = (FragmentActivity) getActivity();
                Executor executor = ContextCompat.getMainExecutor(activity);

                BiometricPrompt prompt = new BiometricPrompt(activity, executor, new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                        super.onAuthenticationSucceeded(result);
                        JSObject ret = new JSObject();
                        ret.put("success", true);
                        call.resolve(ret);
                    }

                    @Override
                    public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                        super.onAuthenticationError(errorCode, errString);
                        JSObject ret = new JSObject();
                        ret.put("success", false);
                        ret.put("error", errString.toString());
                        call.resolve(ret);
                    }
                });

                BiometricPrompt.PromptInfo promptInfo = new BiometricPrompt.PromptInfo.Builder()
                        .setTitle(title)
                        .setSubtitle(subtitle)
                        .setNegativeButtonText("Cancel")
                        .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG | BiometricManager.Authenticators.BIOMETRIC_WEAK)
                        .build();

                prompt.authenticate(promptInfo);
            } catch (Exception e) {
                call.reject("Biometric prompt error", e);
            }
        });
    }

    @PluginMethod
    public void isNotificationAccessGranted(PluginCall call) {
        ComponentName cn = new ComponentName(getContext(), MfsNotificationListenerService.class);
        String flat = Settings.Secure.getString(getContext().getContentResolver(), "enabled_notification_listeners");
        boolean granted = flat != null && flat.contains(cn.flattenToString());
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        call.resolve(ret);
    }

    @PluginMethod
    public void openNotificationAccessSettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void getPendingParsedTransactions(PluginCall call) {
        try {
            String raw = MfsNotificationListenerService.getPendingNotifications(getContext());
            JSObject ret = new JSObject();
            ret.put("transactions", new JSArray(raw));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Failed reading notifications", e);
        }
    }

    @PluginMethod
    public void clearPendingTransactions(PluginCall call) {
        MfsNotificationListenerService.clearPendingNotifications(getContext());
        call.resolve();
    }

    @PluginMethod
    public void installApkFromUrl(PluginCall call) {
        String urlStr = call.getString("url");
        if (urlStr == null || urlStr.isEmpty()) {
            JSObject err = new JSObject();
            err.put("started", false);
            err.put("error", "Missing APK URL");
            call.resolve(err);
            return;
        }
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(urlStr);
                conn = (HttpURLConnection) url.openConnection();
                conn.setInstanceFollowRedirects(true);
                conn.setConnectTimeout(15000);
                conn.setReadTimeout(30000);
                conn.connect();

                int total = conn.getContentLength();
                File outFile = new File(getContext().getCacheDir(), "Amar-Taka-update.apk");
                try (InputStream in = conn.getInputStream();
                     FileOutputStream out = new FileOutputStream(outFile)) {
                    byte[] buf = new byte[8192];
                    long downloaded = 0;
                    int len;
                    int lastPct = -1;
                    while ((len = in.read(buf)) != -1) {
                        out.write(buf, 0, len);
                        downloaded += len;
                        if (total > 0) {
                            int pct = (int) ((downloaded * 100L) / total);
                            if (pct != lastPct && (pct % 5 == 0 || pct == 100)) {
                                lastPct = pct;
                                JSObject prog = new JSObject();
                                prog.put("progress", pct);
                                notifyListeners("apkDownloadProgress", prog);
                            }
                        }
                    }
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                        && !getContext().getPackageManager().canRequestPackageInstalls()) {
                    Intent permIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + getContext().getPackageName()));
                    permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(permIntent);
                    JSObject res = new JSObject();
                    res.put("started", false);
                    res.put("error", "Allow unknown app install permission and retry.");
                    call.resolve(res);
                    return;
                }

                Uri apkUri = FileProvider.getUriForFile(
                        getContext(),
                        getContext().getPackageName() + ".fileprovider",
                        outFile
                );
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getContext().startActivity(installIntent);

                JSObject res = new JSObject();
                res.put("started", true);
                call.resolve(res);
            } catch (Exception e) {
                JSObject err = new JSObject();
                err.put("started", false);
                err.put("error", e.getMessage() != null ? e.getMessage() : "Download failed");
                call.resolve(err);
            } finally {
                if (conn != null) conn.disconnect();
            }
        }).start();
    }
}
