# Proposal

## Why

Fehler, Schimmel, Überladen und die falsche Backstufe haben noch keine Folgen. Mit einem Konto lohnt sich sorgfältiges Arbeiten, und eine Runde bekommt ein Ende (Issue #5).

## What Changes

- **Konto:** Es startet mit 20 € und steht immer oben im Bild.
- **Kosten:** Ein Boden kostet 2 €, sobald der Teigballen im Ausrollbereich liegt. Jede Zutat, die auf der Pizza landet, kostet 1 €.
- **Verkauf:** 4 € plus 2 € je bestelltem Stück, für jeden Fehler 2 € weniger, aber nie unter 0 €.
- **Trinkgeld:** 3 € für die gewünschte Backstufe.
- **Spielende:** Reicht das Geld für keinen Boden und ist nichts mehr in Arbeit, zeigt das Spiel die Zahl der verkauften Pizzen und lässt sich neu starten.
- **Versionsnummer:** Sie steht unten auf dem Startbildschirm.

**Nicht dabei:** Balancing der Werte, Bestenliste, Speichern, Einkaufen, steigender Schwierigkeitsgrad, fertige Grafik, Sound.

## Capabilities

### New Capabilities

- `geld`: Konto, Kosten, Verkaufspreis, Trinkgeld und Spielende

### Modified Capabilities

- `teig-ausrollen`: Ein Teigballen lässt sich nur ablegen, wenn das Geld für einen Boden reicht
- `pizza-belegen`: Der Startbildschirm zeigt die Versionsnummer

## Impact

Neue Regeln in `src/core/`, Kopfzeile, Ergebnis und Endbild in den Szenen, Texte.

## Annahmen

- Zutaten dürfen das Konto ins Minus bringen. So lässt sich die letzte Pizza noch retten.
- Trinkgeld gibt es auch bei falschen Zutaten.
- Eine gescheiterte, überladene oder verdorbene Pizza kostet nichts extra, Boden und Zutaten sind schon bezahlt.
