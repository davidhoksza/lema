# Avatar package

A package is one JSON file with the extension `.lema`. Punťa, Micka, Vichra and Orbit are built in, others are imported in the parents section. A higher `version` of the same `id` replaces the older package.

| Field | Meaning |
|---|---|
| `format` | format version, currently 1 |
| `id`, `version` | permanent id (lowercase letters, digits, hyphen) and a whole version number |
| `name`, `about`, `trail` | name, short description and name of the path, always `{cs, en}` |
| `forms` | forms of the name for Czech: `acc` (obléct Punťu), `ins` (hraješ s Punťou) |
| `box`, `place` | view box of the drawing and its offset on the path (`up`, `w`) |
| `mouth` | optional, y of the mouth in `box`; the tail of the speech bubble points there |
| `figure`, `goal`, `deco` | SVG of the figure, of the goal of the path (168 × 184) and of the decorations along it |
| `palettes` | colours; the list is in `avatars/shared.mjs`, the first palette is the default |
| `kinds` | kinds of items, the first belongs to level 1 and so on; at least five without `mode` |
| `lines` | spoken lines in both languages |
| `styles`, `tall` | optional drawings for the looks ink comic and anime film, see below; `tall` marks a figure of about 400 × 620 |
| `css`, `music` | animation and placement of the figure, a simple melody |

An item is drawn into the group `class="a-<kind id>"` in the figure, or in the sky (`layer: "sky"`). A kind may also have:

- `mode`: the mode it belongs to, for example `N100` with six kinds. A mode without its own kinds uses the ones without `mode`.
- `rare`: index of the first rare item. Items before it open with level n, rare ones with level n + number of kinds. In N100 those are multiplying and dividing by the same numbers.
- `at`: list of SVG transforms, the item is drawn once for each, for example on both feet.

## Styles

`styles` may hold `ink` (ink comic) and `film` (anime film). An avatar without them is shown in the calm look when a child uses one of those two. A style has:

| Field | Meaning |
|---|---|
| `box`, `figure` | view box and SVG of the figure with the same groups for items; about 400 × 460, or 400 × 620 for a tall one |
| `mouth` | optional, as above |
| `face` | view box of the head, for the small picture in the settings |
| `land` | landscape behind the level selection, 390 × 700; its path passes the level buttons (`LAND` in `js/app.js`) |
| `back` | backdrop of the other screens, 390 × 320 |
| `goal` | goal of the path, 168 × 184 |
| `palettes` | colours for each palette of the package. `btn`, `btnd`, `at` colour the buttons, `back` and `near` the background, `onnear` is text on it. The ones starting with `z` are used only by the drawings. |
| `kinds` | for each kind of the package `box`, `rot`, `at` and `items` in the same order. An item may have its own `at`, such as a bird on the shoulder. |

A thing for the sky is drawn into the group `a-sky` in `land` and `back`. The drawings of the built-in avatars come from `avatars/things.mjs` and `avatars/serious/`; the same points are drawn in each style. The drawings are large, so they are cleaned when they are first used.

The group `acc a-cape` appears after the first completed level. Moods: classes `m-happy` and `m-think` on the drawing, `talk` while speaking. In the figure, `eyes` and `happy`, `shut` and `open`, `brow` (thinking) and `brw` (otherwise), and `jaw` are shown or moved by them.

A package is checked on import. Only shapes are kept from the drawings, scripts and external links are removed.

The sources are in `avatars/*.mjs`, `npm run build` turns them into packages.
