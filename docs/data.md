# Saved data

All progress is one JSON document in the app's private folder (`lema.json`, with the previous version in `lema.previous.json`). `js/data.js` reads and migrates it.

```
schema     format version
device     random device id
settings   language, sounds, volume, questions per round, avatars switched off
pin        hash of the parent PIN, not included in backups
profiles   children by random id
  name, created, updated, look (B, D, T or F)
  stats    device → day → mode → question type → [count, right first time, time in ms]
  avatar, section      chosen avatar and the last shown part of the level selection
  worlds   avatar → stars, items, gifts, colours; shared by all modes
  modes    mode →
    hidden, start      hidden by a parent, starting level
    easy               answers are always picked from options
    done               avatar → completed levels
    facts              question → {lv, b box 1-5, n count, w mistakes, d when it is due}
    know               skill → right answers so far, decides how much help a question gets
    acc, pace          accuracy of the last round and usual time by level
```

## Rules that keep an update from ever deleting progress

1. A new field gets a default value in `newDoc`, `newProfile`, `newMode` or `newWorld`. Older data is completed when it is loaded.
2. When a meaning or shape changes, increase `SCHEMA` and add a migration to `STEPS`. Never delete an old migration.
3. Ids of avatars, item kinds and modes and the order of items within a kind never change, they are part of the saved data.
4. Every format change has a test. `tests/saved-0.1.1.json` was written by the released version 0.1.1.

## Format versions

- 1: versions 0.1.x, the avatar and its world were stored inside the mode.
- 2: since 0.2.0, the avatar and worlds belong to the child.

## Future sync

Profiles have random ids and a time of change, statistics are counters kept per device. Two devices can therefore be merged: counters side by side, the newer record for questions. Sync itself is not implemented yet.
