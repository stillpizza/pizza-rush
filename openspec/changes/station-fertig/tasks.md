# Tasks

## 1. Spielregeln

- [ ] 1.1 Bestellung mit Stücken und Extra, Rechnung und Preis; Unit-Tests zu `bestellung` und `geld` sind grün
- [ ] 1.2 Station Fertig in den Regeln: Reihenfolge, Schnitte, Extra, Einpacken, Spielende; Unit-Tests zu `pizza-fertigmachen` und `pizza-backen` sind grün
- [ ] 1.3 Wartende Kunden mit Reihenfolge und eigenem Aussehen; Unit-Tests zu `tresen` sind grün

## 2. Ansichten

- [ ] 2.1 Vier Knöpfe unten mit Zahlen und Tasten 1 bis 4; Browser-Tests zu `stationen` und `pizza-backen` sind grün
- [ ] 2.2 Ansicht Fertig mit großer Pizza, Markierungen, Schalen und „Einpacken“; Browser-Tests zu `pizza-fertigmachen` sind grün, auch für einen Wisch, der auf einem Zettel beginnt
- [ ] 2.3 Zettel und Details mit Stücken und Extra; Browser-Tests zu `bestellung` sind grün
- [ ] 2.4 Tresen mit bis zu acht Kunden, Wunsch und Rechnung mit Extra; Browser-Tests zu `tresen` sind grün

## 3. Ton und Doku

- [ ] 3.1 Geräusche für Schnitt, Extra und Karton; Tests zu `ton` sind grün
- [ ] 3.2 `docs/spielidee.md` und `docs/quellen.md` auf den neuen Stand bringen und gegen das Spiel lesen

## 4. Gesamtprüfung

- [ ] 4.1 In Handygröße und am Desktop selbst spielen, Bildrate messen; `npm run check` und `npm run test:e2e` sind grün
