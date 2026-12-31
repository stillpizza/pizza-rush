# Proposal

## Why

Am Tacho im Ofen ist nicht abzulesen, ab wann eine Pizza verkohlt ist. Markiert ist nur der Wunsch in Grün, der letzte Abschnitt des Rings sieht aus wie der Rest. Die Pizza verkohlt deshalb scheinbar plötzlich, während der Tacho noch nicht voll ist (Issue #118).

## What Changes

- **Letzter Abschnitt rot-schwarz gestreift:** An jedem Tacho ist von Anfang an zu sehen, ab wann die Pizza verkohlt ist.
- **Verkohlt:** Erreicht der Zeiger den Abschnitt, wird dieser ganz rot.
- Der rote Fortschritt nach Grün endet vor den Streifen, damit sie immer frei bleiben.

**Nicht dabei:** Backzeiten, Länge des Rings, grüner Bereich, Alarm, Rauch, Ton, Wegwerfen, die Texte der Hinweise und die Reihenfolge der Bestellungen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pizza-backen`: Der Tacho zeigt auch, ab wann die Pizza verbrannt ist.

## Impact

Tacho im Ofen und in den Hinweisen, seine Bilder, `docs/stil.md`, `docs/spielidee.md`, Tests.

## Annahmen

- Der Zeiger läuft nach dem Verkohlen wie heute noch 6 Sekunden weiter durch den roten Abschnitt.
- Die Hinweise „Noch zu früh“ und „Zu lange gebacken“ zeigen denselben Tacho und damit auch die Streifen, ohne neuen Text.
- Im Spiel heißt es weiter „Verbrannt!“.
