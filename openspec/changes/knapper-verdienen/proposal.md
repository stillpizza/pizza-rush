# Proposal

## Why

Geld verdienen ist zu leicht (Issue #75). Das Tempo passt, aber selbst mit Fehlern und langen Wartezeiten bleibt an fast jeder Pizza Gewinn. Und bei Fehlern stehen zu viele Details auf der Rechnung.

## What Changes

- **Pizzen bringen weniger:** Der feste Grundpreis von 4 $ fällt weg. Der Kunde zahlt nur noch 2 $ je bestellter Portion und je bestelltem Extra.
- **Fehler kosten 4 $ statt 3 $.** Was als Fehler zählt, bleibt gleich.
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

## Offene Fragen

- Anfänger mit vielen Fehlern gehen damit nach etwa 7 Minuten pleite. Ist das in Ordnung, bis es Level gibt?
