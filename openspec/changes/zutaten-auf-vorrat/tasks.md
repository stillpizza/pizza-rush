# Tasks

## 1. Spielregeln

- [ ] 1.1 Vorrat, Treffer mit Extra-Portionen, Schimmel und Würfe nur für Schalen mit Platz; Unit-Tests zu `zutaten-schneiden` sind grün
- [ ] 1.2 Belegen aus dem Vorrat, höchstens 8 Portionen, Überladen entfernen, fehlende Zutaten je Zettel; Unit-Tests zu `pizza-belegen`, `bestellung` und `geld` sind grün

## 2. Ansichten

- [ ] 2.1 Zubereiten mit großer Pizza, vier Schalen, „Mehr Zutaten“ und Hinweisen; Browser-Tests zu `pizza-belegen` und `teig-ausrollen` sind grün
- [ ] 2.2 Seite zum Schneiden mit Schalen, „Fertig“ und Flamme, dazu Wechsel per Tipp und Taste; Browser-Tests zu `zutaten-schneiden` und `stationen` sind grün
- [ ] 2.3 Zettel beim Schneiden, auch mit vier Bestellungen lesbar; Browser-Tests zu `bestellung` sind grün, auch für einen Wisch, der auf einem Zettel beginnt

## 3. Ton und Doku

- [ ] 3.1 Geräusche für Schale, Auflegen und Schimmel; Tests zu `ton` sind grün
- [ ] 3.2 `docs/spielidee.md`, `docs/quellen.md` und den Zweck der Spec `pizza-belegen` auf den neuen Stand bringen und gegen das Spiel lesen

## 4. Gesamtprüfung

- [ ] 4.1 In Handygröße und am Desktop selbst spielen, Bildrate messen; `npm run check` und `npm run test:e2e` sind grün
