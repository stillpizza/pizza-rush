# Tasks

## 1. Spielregeln

- [ ] 1.1 Kunden, Geduld, fortlaufende Nummern, höchstens vier Zettel und freies Annehmen; Unit-Tests zu `tresen` und `bestellung` sind grün
- [ ] 1.2 Zuordnung der Pizza zur ältesten Bestellung, neue Backzeiten, Herausholen, Wegwerfen, Abkassieren, Trinkgeld und Spielende; Unit-Tests zu `pizza-backen` und `geld` sind grün

## 2. Rahmen

- [ ] 2.1 Neues Spielfeld, Stationsknöpfe mit Zahlen und Tasten, Start- und Endbild im Food-Truck-Look; Browser-Tests zu `stationen`, Start und Schärfe sind grün
- [ ] 2.2 Bestellzettel, Konto und Details; Browser-Tests zu `bestellung` sind grün, auch für einen Wisch, der auf einem Zettel beginnt

## 3. Stationen

- [ ] 3.1 Tresen mit Straße, Kunden und den Feldern „Bestellen“ und „Abholen“; Browser-Tests zu `tresen` sind grün
- [ ] 3.2 Zubereiten mit freier Fläche, Arbeitsfläche und „In den Ofen“; Browser-Tests zu `pizza-belegen` und `teig-ausrollen` sind grün
- [ ] 3.3 Ofen mit drei Plätzen, Tacho und Herausholen; Browser-Tests zu `pizza-backen` sind grün

## 4. Ton und Stil

- [ ] 4.1 Geräusche für Annehmen, Glocke, Kasse und Wegwerfen; Tests zu `ton` sind grün
- [ ] 4.2 `docs/stil.md` mit Ort, Farben und den vier Regeln aus #44, `docs/spielidee.md` und `docs/quellen.md` auf den neuen Stand bringen und gegen das Spiel lesen

## 5. Gesamtprüfung

- [ ] 5.1 In Handygröße und am Desktop selbst spielen, Bildrate messen; `npm run check` und `npm run test:e2e` sind grün
