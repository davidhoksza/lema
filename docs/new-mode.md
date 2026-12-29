# New mode

A mode is a module with the same interface as `js/s50.js` and `js/n100.js`, listed in `MODES` in `js/app.js`. Choosing questions, repetition, rewards and statistics are shared in `js/practice.js` and `js/data.js`.

A mode provides:

- `id`, `levels` (examples) and `sections`: `{id, from, n}`, the parts of the level selection. Each section has its own tab and a path with 5 or 6 stops (`PATHS` in `js/app.js`).
- Questions: `gen(level, index)`, `base`, `key` and `parse`, `answer`, `similar`, optionally `fill` (missing numbers).
- Display: `text`, `cells` (`null` is the answer box, `'rest'` the box for a remainder), `digits`, `ways` (explanations), `demos` (questions explained in the parents section).
- Statistics: `type`, `cols`, `typeInfo`.
- Help, all optional: `skill` (what the child is learning in a question), `choices` (four options), `dots` (picture) and `explain` (a sentence after the answer). A skill starts with dots and options, the dots go to the Hint button after two right answers and typing starts after three. A mistake takes one step back.

Names are in `js/i18n.js` under `mode.<id>`, `<id>.<level>` and `sec.<section>`. Avatars can bring items for the mode, see [avatar package](avatar-package.md).
