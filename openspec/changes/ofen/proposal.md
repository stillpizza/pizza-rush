# Proposal

## Why

Bisher endet eine Pizza nur durch Überladen. Mit dem Ofen entscheidet der Spieler selbst, wann sie fertig belegt und wann sie fertig gebacken ist. Weil er währenddessen schon die nächste belegt, entsteht die Hektik, die zu „Rush“ passt (Issue #8).

## What Changes

- Rechts neben den drei Zutatenspalten kommt eine vierte Spalte dazu: der Ofen.
- Wer die belegte Pizza dort loslässt, schiebt sie hinein und bekommt sofort einen neuen Boden.
- Bis zu drei Pizzen backen gleichzeitig, jede für sich, über fünf Stufen: roh, halbfertig, fertig, gut gebräunt, verkohlt.
- Aussehen und ein Symbol an jeder Pizza zeigen die Stufe.
- Doppeltes Antippen holt eine Pizza heraus: roh und verkohlt gescheitert, sonst verkauft.

**Nicht dabei:** Bestellungen und gewünschte Backstufe (Issue #4), Geld und Trinkgeld (Issue #5), fertige Grafik, Sound.

## Capabilities

### New Capabilities

- `pizza-backen`: wie Pizzen in den Ofen kommen, backen und herausgeholt werden

### Modified Capabilities

- `pizza-belegen`: Start, Fallen und Bewegen berücksichtigen die vierte Spalte

## Impact

Spielregeln in `src/core/`, Spielszene und Texte. Alle Spalten werden schmaler, damit vier auf das iPhone passen.

## Annahmen

- Jede Stufe dauert 4 Sekunden, verkohlt ist die Pizza nach 16.
- Drei Plätze im Ofen. Verkohlte Pizzen belegen ihren Platz, bis man sie herausholt.
- Ein leerer Boden kann nicht in den Ofen.
- Was im Ofen liegt, kann nicht weiter belegt werden.
- Am Desktop holt ein Doppelklick die Pizza heraus, eine Taste gibt es dafür noch nicht.
