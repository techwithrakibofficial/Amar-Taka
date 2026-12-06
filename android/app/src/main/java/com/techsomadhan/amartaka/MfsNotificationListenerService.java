package com.techsomadhan.amartaka;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import org.json.JSONArray;
import org.json.JSONObject;

public class MfsNotificationListenerService extends NotificationListenerService {
    private static final String PREF_NAME = "amartaka_mfs_notifications";
    private static final String KEY_PENDING = "pending_notifications";

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || sbn.getNotification() == null) return;
        Bundle extras = sbn.getNotification().extras;
        if (extras == null) return;

        CharSequence titleSeq = extras.getCharSequence("android.title");
        CharSequence textSeq = extras.getCharSequence("android.text");
        String title = titleSeq != null ? titleSeq.toString() : "";
        String text = textSeq != null ? textSeq.toString() : "";
        String combined = (title + " " + text).toLowerCase();

        boolean isFinancial = combined.contains("bkash") || combined.contains("nagad") ||
                              combined.contains("rocket") || combined.contains("upay") ||
                              combined.contains("trxid") || combined.contains("cash in") ||
                              combined.contains("cash out") || combined.contains("send money") ||
                              combined.contains("debited") || combined.contains("credited");

        if (isFinancial) {
            saveNotification(getApplicationContext(), title, text, sbn.getPackageName(), System.currentTimeMillis());
        }
    }

    public static synchronized void saveNotification(Context context, String title, String text, String pkg, long timestamp) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_PENDING, "[]");
            JSONArray array = new JSONArray(raw);
            JSONObject item = new JSONObject();
            item.put("title", title);
            item.put("message", text);
            item.put("package", pkg);
            item.put("timestamp", timestamp);
            array.put(item);
            if (array.length() > 50) {
                JSONArray trimmed = new JSONArray();
                for (int i = array.length() - 50; i < array.length(); i++) {
                    trimmed.put(array.get(i));
                }
                array = trimmed;
            }
            prefs.edit().putString(KEY_PENDING, array.toString()).apply();
        } catch (Exception ignored) {}
    }

    public static synchronized String getPendingNotifications(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        return prefs.getString(KEY_PENDING, "[]");
    }

    public static synchronized void clearPendingNotifications(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_PENDING, "[]").apply();
    }
}
