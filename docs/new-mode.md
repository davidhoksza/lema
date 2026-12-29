# New mode

A mode is a module with the same interface as `js/s50.js`, listed in `MODES` in `js/app.js`. Choosing questions, repetition, rewards and statistics are shared in `js/practice.js` and `js/data.js`.

A mode provides: `id`, `levels` (examples), `gen`, `base`, `key` and `parse`, `answer`, `similar`, `ways` (explanations), `text`, `cells`, `type`, `cols` and `typeInfo` (statistics), `demo`, `maxDigits` and optionally `fill` (missing numbers). Names are in `js/i18n.js` under `mode.<id>` and `<id>.<level>`.

A second mode also needs a screen for choosing the mode and a variable number of stops on the path, which now has five.
