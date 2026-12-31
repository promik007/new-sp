package com.parthosaha.hourlysms;

import android.accessibilityservice.AccessibilityService;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.Toast;
import java.util.ArrayList;
import java.util.List;

/** Picks the named chat in WhatsApp/Viber and presses Send. Stops whenever unsure. */
public class AutoSendService extends AccessibilityService {
    static AutoSendService running;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String app, chat;
    private long until;
    private int sends;
    private boolean picked;

    @Override protected void onServiceConnected() { running = this; }
    @Override public void onDestroy() { running = null; super.onDestroy(); }
    @Override public void onInterrupt() { chat = null; }
    @Override public void onAccessibilityEvent(AccessibilityEvent event) {}

    void start(String targetApp, String targetChat) {
        handler.removeCallbacksAndMessages(null);
        app = targetApp;
        chat = targetChat;
        sends = 0;
        picked = false;
        until = SystemClock.uptimeMillis() + 15000;
        handler.postDelayed(this::step, 1200);
    }

    private void step() {
        if (chat == null) return;
        if (sends >= 2 || SystemClock.uptimeMillis() > until) {
            String note = sends > 0 ? "Check the chat: was it sent?" : "Auto send stopped - send by hand";
            Toast.makeText(this, note, Toast.LENGTH_LONG).show();
            chat = null;
            return;
        }
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root != null && String.valueOf(root.getPackageName()).startsWith(app)) {
            List<AccessibilityNodeInfo> names = new ArrayList<>();
            find(root, chat, false, names);
            if (!names.isEmpty()) {
                if (!picked) {
                    picked = tap(names.get(0));
                } else {
                    List<AccessibilityNodeInfo> buttons = new ArrayList<>();
                    find(root, "Send", true, buttons);
                    // more than one Send button means we cannot tell which chat it belongs to
                    if (buttons.size() == 1 && tap(buttons.get(0))) sends++;
                }
            }
        }
        handler.postDelayed(this::step, 1200);
    }

    private void find(AccessibilityNodeInfo node, String want, boolean button, List<AccessibilityNodeInfo> out) {
        if (node == null) return;
        boolean match = same(node.getText(), want) || (button && same(node.getContentDescription(), want));
        if (match && !node.isEditable()) out.add(node);
        for (int i = 0; i < node.getChildCount(); i++) find(node.getChild(i), want, button, out);
    }

    private boolean same(CharSequence value, String want) {
        return value != null && value.toString().trim().equalsIgnoreCase(want.trim());
    }

    private boolean tap(AccessibilityNodeInfo node) {
        while (node != null && !node.isClickable()) node = node.getParent();
        return node != null && node.performAction(AccessibilityNodeInfo.ACTION_CLICK);
    }
}
