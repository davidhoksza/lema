# Saved data

All progress is one JSON document in the app's private folder (`lema.json`, with the previous version in `lema.previous.json`). `js/data.js` reads and migrates it.

```
schema     format version
device     random device id
settings   language, sounds, volume, questions per round, avatars switched off
pin        hash of the parent PIN, not included in backups
profiles   children by random id
  name, created, updated, look
  stats    device → day → mode → question type → [count, right first time, time in ms]
  modes    mode →
    avatar, start      chosen avatar and starting level
    facts              question → {lv, b box 1-5, n count, w mistakes, d when it is due}
    acc, pace          accuracy of the last round and usual time by level
    worlds             avatar → stars, items, gifts, completed levels, colours
```

## Rules that keep an update from ever deleting progress

1. A new field gets a default value in `newDoc`, `newProfile`, `newMode` or `newWorld`. Older data is completed when it is loaded.
2. When a meaning or shape changes, increase `SCHEMA` and add a migration to `STEPS`. Never delete an old migration.
3. Ids of avatars, item kinds and modes and the order of items within a kind never change, they are part of the saved data.
4. Every format change has a test.

## Future sync

Profiles have random ids and a time of change, statistics are counters kept per device. Two devices can therefore be merged: counters side by side, the newer record for questions. Sync itself is not implemented yet.
