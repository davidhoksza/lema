# Avatar package

A package is one JSON file with the extension `.lema`. Punťa, Micka, Vichra and Orbit are built in, others are imported in the parents section. A higher `version` of the same `id` replaces the older package.

| Field | Meaning |
|---|---|
| `format` | format version, currently 1 |
| `id`, `version` | permanent id (lowercase letters, digits, hyphen) and a whole version number |
| `name`, `about`, `trail` | name, short description and name of the path, always `{cs, en}` |
| `forms` | forms of the name for Czech: `acc` (obléct Punťu), `ins` (hraješ s Punťou) |
| `box`, `place` | view box of the drawing and its offset on the path (`up`, `w`) |
| `figure`, `goal`, `deco` | SVG of the figure, of the goal of the path (168 × 184) and of the decorations along it |
| `palettes` | colours; the list is in `avatars/shared.mjs`, the first palette is the default |
| `kinds` | kinds of items, the first belongs to level 1 and so on; at least five without `mode` |
| `lines` | spoken lines in both languages |
| `css`, `music` | animation and placement of the figure, a simple melody |

An item is drawn into the group `class="a-<kind id>"` in the figure, or in the sky (`layer: "sky"`). A kind may also have:

- `mode`: the mode it belongs to, for example `N100` with six kinds. A mode without its own kinds uses the ones without `mode`.
- `rare`: index of the first rare item. Items before it open with level n, rare ones with level n + number of kinds. In N100 those are multiplying and dividing by the same numbers.
- `at`: list of SVG transforms, the item is drawn once for each, for example on both feet.

The group `acc a-cape` appears after the first completed level. Moods: classes `m-happy` and `m-think` on the drawing, `talk` while speaking.

A package is checked on import. Only shapes are kept from the drawings, scripts and external links are removed.

The sources are in `avatars/*.mjs`, `npm run build` turns them into packages.
