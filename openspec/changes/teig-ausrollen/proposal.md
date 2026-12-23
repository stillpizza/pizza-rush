# Proposal

## Why

Bisher erscheint jeder Pizzaboden von selbst. Künftig bereitet der Spieler ihn zu und plant dabei voraus: Teig, Belag und Ofen brauchen gleichzeitig Aufmerksamkeit (Issue #10).

## What Changes

- Ganz unten liegt waagerecht die Arbeitsfläche mit Teigballenbox und Ausrollbereich.
- Der Spieler zieht einen Teigballen aus der Box in den Ausrollbereich und tippt ihn an: Ballen, halb ausgerollt, vollständig ausgerollt.
- Nur ein vollständig ausgerollter Boden lässt sich auf die Spalten ziehen.
- **BREAKING:** Beim Start, nach dem Ofen und nach dem Überladen kommt kein Boden mehr von selbst.

**Nicht dabei:** Bestellungen (Issue #4), Kosten für Teig (Issue #5), fertige Grafik, Sound.

## Capabilities

### New Capabilities

- `teig-ausrollen`: Arbeitsfläche, Teigballen und Ausrollen

### Modified Capabilities

- `pizza-belegen`: Start, Bewegen, Landen und Überladen ohne automatischen Boden
- `pizza-backen`: Nach dem Hineinschieben sind die Spalten leer

## Impact

Spielregeln in `src/core/`, Spielszene und Texte. Spalten und Ofenplätze werden niedriger.

## Annahmen

- 6 Tipps rollen einen Teig aus: nach 3 ist er halb, nach 6 vollständig fertig.
- Der Spieler kann den nächsten Teig schon ausrollen, während eine Pizza belegt wird. Diese bleibt dabei stehen und fängt weiter Zutaten.
- Auf der Arbeitsfläche ist Platz für einen Teig, auf den Spalten für eine Pizza. Die Box ist nie leer.
- Zutaten fallen auch, wenn kein Boden auf den Spalten liegt.
- Am Desktop bedient man die Arbeitsfläche mit der Maus.
