# LEMA

LEarn Math with Avatar: an Android app in which primary school children practise arithmetic with an animated avatar. It works without internet, accounts or ads, and progress stays on the device. The internet is used only to look for a new version and to download it when a parent asks for it.

It has two modules: **S50**, adding and subtracting up to 50, and **N100**, multiplying and dividing up to 100.

## Features

- Adding and subtracting in five levels, from sums up to ten to two two-digit numbers, with missing numbers (17 + _ = 25) at the end of every round.
- Multiplying and dividing in twelve levels, from × 1, 2, 5, 10 to division with a remainder. New rows start with a picture of dots and four options, later the child types the answer.
- Spaced repetition: wrong and slow questions return more often, mastered ones only after several days.
- After a second mistake a picture explanation, usually in more than one way, and a similar question a little later.
- The avatars Punťa, Micka, Vichra and Orbit, each with its own path, stars and 66 items.
- A party: every 15 rounds a new friend joins, chosen from three and given a name. Each of up to five members has its own nature, lines and clothes.
- Six tricks for stars, played by solid figures after right answers, and a celebration with fireworks for every finished level.
- Statistics by day, week, month and year, several children on one device, a parents section behind a PIN where a module can be hidden or started at a higher level.
- Czech (default) and English, four looks (calm card, comic, ink comic, anime film), phones and tablets with Android 8 or newer.

## Installing and updating

The APK is in the [latest release](https://github.com/davidhoksza/lema/releases/latest). Install a new version over the old one and the progress stays. Only uninstalling deletes it, which is why the parents section can save a backup to a file.

## Development

The app is a web page in `app/src/main/assets/www` shown by a thin Kotlin layer. The only library is [three.js](https://threejs.org) for the solid figures, kept in `js/three` and loaded only when a figure is needed.

```sh
npm test                        # teaching rules, data, texts and packages
node tools/serve.mjs            # the app in a browser at http://localhost:8123
node tests/e2e.mjs              # a walk through the whole app, needs Playwright
npm run build                   # avatar packages after a change in avatars/
./gradlew assembleDebug         # debug APK, installs next to the release version
```

- [Saved data and rules for changing it](docs/data.md)
- [Avatar package](docs/avatar-package.md)
- [New mode](docs/new-mode.md)
- [Releasing a new version](docs/releasing.md)
