# Proposal

## Why

Geld verdienen ist zu leicht (Issue #75). Das Tempo passt, aber selbst mit Fehlern und langen Wartezeiten bleibt an fast jeder Pizza Gewinn. Und bei Fehlern stehen zu viele Details auf der Rechnung.

## What Changes

- **Neuer Preis:** 5 $ plus 1 $ je bestellter Portion und je bestelltem Extra (bisher 4 $ plus 2 $), abzüglich 2 $ je Fehler (bisher 3 $). Was als Fehler zählt, bleibt gleich.
- **Gleicher Gewinn bei jeder Bestellung:** Liegt alles Bestellte auf der Pizza, bleiben nach Abzug der Kosten 6 $ ohne Fehler, 2 $ mit einem Fehler und 0 $ mit zwei. Ab drei Fehlern macht der Spieler Verlust.
- **Kurze Rechnung:** Bei Belag, Backen und Schnitt steht nur noch „passt“ oder „passt nicht“, darunter das Trinkgeld. Extras zählen zum Belag.

**Nicht dabei:** Tempo, Geduld, Trinkgeld, Startgeld und die Kosten für Boden, Zutaten und Extras bleiben. Level kommen später.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `geld`: Preis und Abzüge
- `tresen`: Zeilen auf der Rechnung

## Impact

Geldregeln, Rechnung am Tresen, Texte, Tests, `docs/spielidee.md`.

## Annahmen

- Die Zeile „Wartezeit: zu lang“ bleibt, erscheint aber wie bisher nur, wenn der Kunde zu lange gewartet hat. Sonst wäre bei lauter „passt“ nicht zu verstehen, warum Geld fehlt.
- Wer eine bestellte Zutat oder ein Extra weglässt, spart die Kosten dafür. Sein Gewinn ist dann je Stück 1 $ höher als bei anderen Fehlern.
