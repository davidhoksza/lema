# Vydání nové verze

Všechna vydání musí být podepsaná stejným klíčem. Jinak Android novou verzi odmítne nainstalovat přes starou. Klíč není v repozitáři: je v tajných hodnotách GitHub Actions `LEMA_KEYSTORE_BASE64` a `LEMA_KEYSTORE_PASSWORD` a v Davidově záloze.

1. Zvyš `lema.version` v `gradle.properties` a slouč do hlavní větve.
2. Pod Davidovým účtem založ koncept vydání se značkou `v` + verze, např. `v0.1.0`.
3. Vytvoř a pošli stejnou značku. Sestavení projde testy a přiloží podepsané APK ke konceptu.
4. Zkontroluj APK a vydání zveřejni. Aplikace ho nabídne rodičům do jednoho dne.
