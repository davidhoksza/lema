# Vydání nové verze

Všechna vydání musí být podepsaná stejným klíčem. Jinak Android novou verzi odmítne nainstalovat přes starou. Klíč není v repozitáři: je v tajných hodnotách GitHub Actions `LEMA_KEYSTORE_BASE64` a `LEMA_KEYSTORE_PASSWORD` a v Davidově záloze.

1. Zvyš `lema.version` v `gradle.properties` a slouč do větve `main`.
2. David na GitHubu otevře [nové vydání](https://github.com/davidhoksza/lema/releases/new), zadá značku `v` + verze (např. `v0.1.0`) nad větví `main` a dá Publish.
3. Značka spustí sestavení. To projde testy, podepíše APK a do deseti minut ho k vydání přiloží.
4. Aplikace novou verzi nabídne rodičům, až když je APK přiložené, nejpozději do druhého dne.
