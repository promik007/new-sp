import pathlib, shutil
main = pathlib.Path("android/app/src/main")
for f in pathlib.Path("native").glob("*.java"):
    shutil.copy(f, main / "java/com/parthosaha/hourlysms" / f.name)
(main / "res/xml").mkdir(parents=True, exist_ok=True)
shutil.copy("native/auto_send.xml", main / "res/xml/auto_send.xml")
perms = "".join(f'<uses-permission android:name="android.permission.{p}"/>' for p in ["SEND_SMS", "READ_CONTACTS", "USE_EXACT_ALARM"])
perms += '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32"/><uses-feature android:name="android.hardware.telephony" android:required="false"/>'
service = ('<service android:name=".AutoSendService" android:exported="true" android:label="Hourly SMS auto send" '
  'android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"><intent-filter><action android:name="android.accessibilityservice.AccessibilityService"/></intent-filter>'
  '<meta-data android:name="android.accessibilityservice" android:resource="@xml/auto_send"/></service>')
m = main / "AndroidManifest.xml"
m.write_text(m.read_text().replace("</application>", service + "</application>").replace("</manifest>", perms + "</manifest>"))
