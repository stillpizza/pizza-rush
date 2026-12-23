# Tasks

## 1. Spielregeln

- [ ] 1.1 Teigballen ablegen und in 6 Tipps über drei Stufen ausrollen in `src/core/dough.ts`; Unit-Tests für jede Stufengrenze, belegten Bereich und weiteres Antippen
- [ ] 1.2 `Round` ohne automatischen Boden: Start, Ablegen auf den Spalten, Ofen, Überladen und Pfeiltasten; Unit-Tests für jedes Scenario mit und ohne Boden

## 2. Spielszene

- [ ] 2.1 Arbeitsfläche mit Ausrollbereich und Teigballenbox zeichnen, Pizzaboden und Ofenplätze nach oben rücken; bestehende Browser-Tests angleichen
- [ ] 2.2 Teigballen ziehen und ablegen, Ausrollen mit sichtbaren Stufen; Browser-Tests für Ablegen, Danebenlegen und alle drei Stufen
- [ ] 2.3 Fertigen Boden auf die Spalten ziehen, Berührungen nach Startbereich trennen; Browser-Tests für jedes Scenario und für Ausrollen mit zweitem Finger beim Belegen

## 3. Gesamtprüfung

- [ ] 3.1 In Handygröße und am Desktop selbst spielen; `npm run check` und `npm run test:e2e` sind grün
