# Balíček avatara

Balíček je jeden soubor JSON s příponou `.lema`. Punťa, Micka a Vichra jsou přibalené, další se nahraje v části Pro rodiče. Vyšší `version` stejného `id` nahradí starší balíček.

| Položka | Význam |
|---|---|
| `format` | verze formátu, nyní 1 |
| `id`, `version` | stálé označení (malá písmena, číslice, pomlčka) a celé číslo verze |
| `name`, `about`, `trail` | jméno, krátký popis a název cesty, vždy `{cs, en}` |
| `forms` | tvary jména pro češtinu: `acc` (obléct Punťu), `ins` (hraješ s Punťou) |
| `box`, `place` | výřez kresby a její posun na cestě (`up`, `w`) |
| `figure`, `goal`, `deco` | SVG postavy, cíle cesty (168 × 184) a ozdoby u cesty |
| `palettes` | barvy; seznam je v `avatars/shared.mjs`, první paleta je výchozí |
| `kinds` | druhy doplňků, první patří k levelu 1 atd.; aspoň pět |
| `lines` | hlášky v obou jazycích |
| `css`, `music` | animace a umístění postavy, jednoduchá melodie |

Doplněk se kreslí do skupiny `class="a-<id druhu>"` v postavě, nebo na oblohu (`layer: "sky"`). Skupina `acc a-cape` se ukáže po prvním splněném levelu. Nálady: třídy `m-happy` a `m-think` na kresbě, `talk` při mluvení.

Při nahrání se balíček zkontroluje a z kreseb zůstanou jen tvary, skripty a odkazy ven se odstraní.

Zdroje jsou v `avatars/*.mjs`, balíčky z nich vyrobí `npm run build`.
