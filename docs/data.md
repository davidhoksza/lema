# Uložená data

Celý postup je jeden dokument JSON v soukromé složce aplikace (`lema.json`, předchozí verze v `lema.previous.json`). Čte a převádí ho `js/data.js`.

```
schema     verze formátu
device     náhodné označení zařízení
settings   jazyk, zvuky, hlasitost, počet příkladů v kole, vypnutí avataři
pin        otisk rodičovského PINu, do zálohy se neukládá
profiles   děti podle náhodného id
  name, created, updated, look
  stats    zařízení → den → mód → druh příkladu → [počet, napoprvé správně, čas v ms]
  modes    mód →
    avatar, start      zvolený avatar a počáteční level
    facts              příklad → {lv, b krabička 1-5, n počet, w chyby, d kdy se má vrátit}
    acc, pace          úspěšnost posledního kola a běžný čas podle levelu
    worlds             avatar → hvězdičky, doplňky, dárky, splněné levely, barvy
```

## Pravidla, aby aktualizace nikdy nesmazala postup

1. Nová položka dostane výchozí hodnotu v `newDoc`, `newProfile`, `newMode` nebo `newWorld`. Starší data se při načtení doplní.
2. Když se mění význam nebo tvar, zvyš `SCHEMA` a přidej převod do `STEPS`. Starý převod se nikdy nemaže.
3. Identifikátory avatarů, druhů doplňků, módů a pořadí kousků v druhu se nemění, jsou v uložených datech.
4. Každá změna formátu má test.

## Budoucí synchronizace

Profily mají náhodné id a čas změny, statistiky jsou počítadla zvlášť pro každé zařízení. Dvě zařízení se tak dají sloučit: počítadla vedle sebe, u příkladů novější záznam. Synchronizace sama zatím hotová není.
