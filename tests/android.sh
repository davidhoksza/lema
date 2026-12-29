#!/usr/bin/env bash
# Zkouška na zapnutém emulátoru: první spuštění, aktualizace přes starou verzi a postup po ní. Parametr je složka s APK.
set -euo pipefail
apk=$(find "$1" -name app-debug.apk) test=$(find "$1" -name app-debug-androidTest.apk) app=io.github.davidhoksza.lema.zkouska
mkdir -p obrazky
run() { # am instrument vrací nulu i po chybě, rozhoduje text výsledku
  adb shell am instrument -w "$app.test/io.github.davidhoksza.lema.SmokeTest" | tee /tmp/vysledek
  if ! grep -q "$1" /tmp/vysledek; then adb exec-out screencap -p > obrazky/chyba.png; adb logcat -d | grep -E "chromium|AndroidRuntime|lema" | tail -60; exit 1; fi
}
adb shell pm list packages com.google.android.webview -f; adb shell dumpsys package com.google.android.webview | grep versionName | head -1
adb install "$apk"; adb install "$test"
run "OK prvni spusteni"
adb install -r "$apk"
run "OK po aktualizaci"
adb shell am start -W -n "$app/io.github.davidhoksza.lema.MainActivity"; sleep 12
snimek() { # zmenšený obrázek jde i do záznamu, aby byl vidět bez stahování
  adb exec-out screencap -p > "obrazky/$1.png"; sudo apt-get install -yq imagemagick >/dev/null 2>&1 || true
  echo "OBRAZEK $1 $(convert "obrazky/$1.png" -resize 420x -quality 70 jpg:- | base64 -w0)"
}
snimek cesta
adb shell input tap 260 2000; sleep 4; snimek klepnuti
adb shell input keyevent KEYCODE_BACK; sleep 2
if adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q "$app"; then echo "Zpět aplikaci nezavřelo"; exit 1; fi
