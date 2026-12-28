# Proposal

## Why

Beim Fertigmachen gibt es nur drei Extras (Issue #47). Der PO hat dafür den Handgriff „Selbst träufeln“ gewählt, wenn alle Extras gleich funktionieren.

## What Changes

- **Vier neue Extras:** Chiliöl, Knoblauchöl, Chiliflocken und Oregano, dazu wie bisher Basilikum, Rucola und Parmesan.
- **Ein Handgriff für alle sieben:** greifen und über die Pizza ziehen. Es landet dort, wo man entlangfährt. Ein Doppeltipp verteilt alles von selbst. Loslassen auf der Pizza reicht nicht mehr.
- **Früh losgelassen:** Ein Balken am Schild zeigt, wie viel drauf ist, und man kann weitermachen. Erst die ganze Portion kostet und zählt.
- **Drei Extras je Pizza:** Bereit stehen die bestellten und dazu falsche. So bleibt alles so groß wie heute.
- **Bis zu zwei Extras je Kunde:** Etwa 3 von 10 wünschen keines, 4 eines, 3 zwei.

So sieht es aus: [uebersicht.jpg](uebersicht.jpg)

**Nicht dabei:** Extras nachfüllen, zu viel Öl als Fehler, Balancing (#19).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pizza-fertigmachen`: verstreuen statt auflegen, drei Extras je Pizza
- `bestellung`: bis zu zwei von sieben Extras
- `tresen`: zwei Extras im Feld „Bestellen“
- `geld`: Preis je Extra
- `pizza-aussehen`: sieben unterscheidbare Extras
- `ton`: Öl, Gewürz und Blätter klingen verschieden

## Impact

Bestellung, Station Fertig, Pizza-Maler, Zettel, Bilder, Klänge, Tests, Dokumente.

## Annahmen

- Jedes Extra kostet 1 $ und bringt bestellt 2 $, wie bisher.
- Ein falsches Extra, das nur angefangen ist, gilt nicht als Fehler.
