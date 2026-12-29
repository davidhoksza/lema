#!/usr/bin/env bash
# Test on a running emulator: first launch, an update over the old version and the progress after it. The argument is the folder with the APKs.
set -euo pipefail
apk=$(find "$1" -name app-debug.apk) test=$(find "$1" -name app-debug-androidTest.apk) app=io.github.davidhoksza.lema.debug
mkdir -p screenshots
run() { # am instrument returns zero even after a failure, the outcome text decides
  adb shell am instrument -w "$app.test/io.github.davidhoksza.lema.SmokeTest" | tee /tmp/outcome
  if ! grep -q "$1" /tmp/outcome; then adb exec-out screencap -p > screenshots/failure.png; adb logcat -d | grep -E "chromium|AndroidRuntime|lema" | tail -60; exit 1; fi
}
adb shell pm list packages com.google.android.webview -f; adb shell dumpsys package com.google.android.webview | grep versionName | head -1
adb shell settings put global hide_error_dialogs 1 # a slow emulator reports a stuck launcher
# Play services update themselves on a fresh emulator and Android then kills every app that uses their fonts, ours included
adb shell pm disable-user --user 0 com.google.android.gms; sleep 5
adb install "$apk"; adb install "$test"
run "OK first run"
adb install -r "$apk"
run "OK after update"
adb shell am start -W -n "$app/io.github.davidhoksza.lema.MainActivity"; sleep 12
snap() { # a smaller copy goes to the log so that it can be seen without downloading
  adb exec-out screencap -p > "screenshots/$1.png"; sudo apt-get install -yq imagemagick >/dev/null 2>&1 || true
  echo "SCREENSHOT $1 $(convert "screenshots/$1.png" -resize 420x -quality 70 jpg:- | base64 -w0)"
}
snap path
# the wardrobe button is the last one on the page
adb shell input swipe 540 1700 540 500 300; sleep 2; adb shell uiautomator dump /sdcard/ui.xml >/dev/null; adb shell cat /sdcard/ui.xml > /tmp/ui.xml
at=$(grep -oE 'text="Obléct Micku[^>]*bounds="[^"]*"' /tmp/ui.xml | grep -oE '[0-9]+,[0-9]+' | tr ',\n' '  ' || true)
if [ -z "$at" ]; then echo "The wardrobe button was not found"; grep -oE 'text="[^"]+"' /tmp/ui.xml; exit 1; fi
read -r x1 y1 x2 y2 <<< "$at"; adb shell input tap $(((x1+x2)/2)) $(((y1+y2)/2)); sleep 4; snap tap
in_front() { adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q "$app"; }
# the first Back leads from the wardrobe to the path, the second out of the app
adb shell input keyevent KEYCODE_BACK; sleep 3; in_front || { echo "Back closed the app too early"; exit 1; }
adb shell input keyevent KEYCODE_BACK; sleep 4; if in_front; then echo "Back did not close the app"; exit 1; fi
echo "Back works"
