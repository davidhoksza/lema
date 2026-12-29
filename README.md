# LEMA

LEarn Math with Avatar: aplikace pro Android, ve které děti z 1. stupně procvičují počítání s animovaným avatarem. Funguje bez internetu, účtů a reklam, postup zůstává jen v zařízení.

První verze obsahuje mód **S50**, sčítání a odčítání do 50. Módy pro násobení a dělení přibudou.

## Co umí

- Pět levelů od sčítání do deseti po dvě dvouciferná čísla, na konci každého kola doplňování (17 + _ = 25).
- Opakování: chybné a pomalé příklady se vracejí častěji, zvládnuté až za několik dní.
- Po druhé chybě obrázkové vysvětlení, většinou více cestami, a o chvíli později podobný příklad.
- Avataři Punťa, Micka a Vichra, každý se svou cestou, hvězdičkami a třiceti doplňky.
- Statistiky za dny, týdny, měsíce a roky, víc dětí v jednom zařízení, část pro rodiče za PINem.
- Čeština a angličtina, dva vzhledy, telefon i tablet s Androidem 8 a novějším.

## Instalace a aktualizace

APK je v [posledním vydání](https://github.com/davidhoksza/lema/releases/latest). Novou verzi stačí nainstalovat přes starou, postup zůstane. Smaže ho jen odinstalování, proto jde v části Pro rodiče uložit záloha do souboru.

## Vývoj

Aplikace je webová stránka v `app/src/main/assets/www`, kterou zobrazuje tenká vrstva v Kotlinu. Nepoužívá žádné knihovny.

```sh
npm test                        # výuka, data, texty a balíčky
node tools/serve.mjs            # aplikace v prohlížeči na http://localhost:8123
node tests/e2e.mjs              # průchod celou aplikací, potřebuje Playwright
npm run build                   # balíčky avatarů po změně v avatars/
./gradlew assembleDebug         # zkušební APK, instaluje se vedle ostré verze
```

- [Uložená data a pravidla pro změny](docs/data.md)
- [Balíček avatara](docs/balicek-avatara.md)
- [Nový mód](docs/novy-mod.md)
- [Vydání nové verze](docs/vydani.md)
