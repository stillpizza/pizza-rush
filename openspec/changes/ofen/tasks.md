# Tasks

## 1. Spielregeln

- [ ] 1.1 Ofen mit drei Plätzen, Backzeit, fünf Stufen und Verkauft oder Gescheitert in `src/core/oven.ts`; Unit-Tests für jede Stufengrenze, zwei Pizzen, vollen Ofen und Unterbrechung
- [ ] 1.2 Belegte Pizza aus `Round` in den Ofen geben, neuer Boden in der Mitte, leerer Boden und voller Ofen; Unit-Tests für jedes Scenario samt Überladen beim Backen

## 2. Spielszene

- [ ] 2.1 Vier Spalten mit Ofen zeichnen und Ziehen, Einrasten, Rand und Pfeiltasten anpassen; bestehende Browser-Tests angleichen
- [ ] 2.2 Pizzen im Ofen mit Zutaten, Bräunung und Symbol zeigen; Browser-Test sieht den Wechsel der Stufe
- [ ] 2.3 Doppeltippen und Doppelklick mit „Verkauft!“ und „Gescheitert!“; Browser-Tests für beide Ergebnisse, einmaliges Tippen und den unbewegten Boden

## 3. Gesamtprüfung

- [ ] 3.1 In Handygröße und am Desktop selbst spielen; `npm run check` und `npm run test:e2e` sind grün
