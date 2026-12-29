# Proposal

## Why

Wer an der Station Fertig die letzte Pizza eingepackt hat, muss selbst darauf kommen, unten zum Tresen zu wechseln, um abzukassieren. Das ist nicht ganz intuitiv (Issue #56).

## What Changes

- **Neuer Knopf „Abkassieren“:** Liegt an der Station Fertig keine Pizza mehr und steht am Tresen ein Karton bereit, wird aus „Einpacken“ der grüne Knopf „Abkassieren“. Er führt zum Tresen. Dort steht die Rechnung, und kassiert wird wie bisher.
- **Nur ein Angebot:** Das Spiel wechselt nie von selbst. Solange noch eine Pizza auf dem Blech liegt, bleibt es bei „Einpacken“. Wer mehrere hintereinander einpackt, wird also nicht unterbrochen.
- **Leertaste:** Sie drückt wie bisher den Knopf, der gerade dort steht.
- **Doppelt getippt schadet nicht:** Ein zweiter Tipp innerhalb von 0,4 Sekunden löst weder nach „Einpacken“ den Wechsel noch nach „Abkassieren“ das Kassieren aus.

So sieht es aus: [uebersicht.jpg](uebersicht.jpg)

**Nicht dabei:** Kassieren ohne Blick auf die Rechnung, ein automatischer Wechsel, Änderungen am Tresen. Der Weg über den Knopf „Tresen“ bleibt.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pizza-fertigmachen`: neuer Knopf „Abkassieren“ an der Stelle von „Einpacken“

## Impact

Ansicht der Station Fertig, Stationswechsel, ein Bild, ein Text, Tests, `docs/spielidee.md`.

## Annahmen

- Der Knopf erscheint auch, wenn der Spieler später zur leeren Station Fertig zurückkommt und noch ein Karton am Tresen steht.
- Er ist grün wie der Knopf zum Kassieren am Tresen und trägt nur Text, kein Symbol.
