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
adb shell appops set "$app" REQUEST_INSTALL_PACKAGES allow
run "OK first run"
adb install -r "$apk"
run "OK after update"
# the app installs a new version by itself: Android ends the test together with the app, so the time of the update decides
installed() { adb shell dumpsys package "$app" | grep -m1 lastUpdateTime; }
before=$(installed)
adb shell am instrument -w -e update yes "$app.test/io.github.davidhoksza.lema.SmokeTest" | tee /tmp/outcome || true
for i in $(seq 20); do [ "$(installed)" != "$before" ] && break; sleep 2; done
if [ "$(installed)" = "$before" ]; then echo "The app did not update itself"; adb exec-out screencap -p > screenshots/failure.png; adb logcat -d | grep -E "PackageInstaller|AndroidRuntime|lema" | tail -60; exit 1; fi
echo "The app updated itself"
run "OK after update"
adb shell am start -W -n "$app/io.github.davidhoksza.lema.MainActivity"; sleep 4
snap() { # a smaller copy goes to the log so that it can be seen without downloading
  adb exec-out screencap -p > "screenshots/$1.png"; sudo apt-get install -yq imagemagick >/dev/null 2>&1 || true
  echo "SCREENSHOT $1 $(convert "screenshots/$1.png" -resize 420x -quality 70 jpg:- | base64 -w0)"
}
# waits until the white outfits button is drawn on the green ground at the bottom of the path, a slow emulator can take a while
for i in $(seq 20); do
  snap path > /tmp/path.log; if convert screenshots/path.png -crop 1x1+110+2085 rgb:- | od -An -tu1 | awk '{exit !($1>240 && $2>240 && $3>240)}' && convert screenshots/path.png -crop 1x1+12+2085 rgb:- | od -An -tu1 | awk '{exit !($2>$1+20 && $2>$3)}'; then break; fi; sleep 3
done
cat /tmp/path.log; echo "The path was checked $i times"
if [ "$i" = 20 ]; then echo "The path did not appear"; adb logcat -d | grep -E "chromium|AndroidRuntime|lema" | tail -60; exit 1; fi
# the outfits button at the bottom of the path
adb shell input tap 300 2085; sleep 4; snap tap
in_front() { adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q "$app"; }
# the first Back leads from the wardrobe to the path, the second out of the app
adb shell input keyevent KEYCODE_BACK; sleep 3; in_front || { echo "Back closed the app too early"; exit 1; }
adb shell input keyevent KEYCODE_BACK; sleep 4; if in_front; then echo "Back did not close the app"; exit 1; fi
echo "Back works"
