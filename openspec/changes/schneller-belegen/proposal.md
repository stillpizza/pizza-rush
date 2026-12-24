# Proposal

## Why

Mehr als eine Pizza gleichzeitig im Ofen ist kaum zu schaffen: Der Boden dauert zu lange, passende Zutaten kommen zu selten, und die Hand verdeckt die Backstufen (Issue #23).

## What Changes

- **Boden:** 3 statt 6 Tipps rollen den Teig aus.
- **Mehr Zutaten:** Alle 1 bis 1,3 Sekunden fliegen zwei oder drei statt ein oder zwei, über drei Bahnen und in unterschiedlicher Höhe. Schimmel kommt so oft wie bisher.
- **Doppeltipp für alles:** Teigballen, Sauce, Zutat slicen, Pizza in den Ofen. Ziehen, Wischen und Schaufel bleiben. Abfertigen kann es schon.
- **Backleisten:** Oben steht für jede Pizza im Ofen eine Leiste mit den fünf Backstufen. Ein Zeiger wandert darüber, der Wunsch ist markiert, und bei Treffer leuchtet sie gelb.

**Nicht dabei:** Sounds, Level und steigende Schwierigkeit, Balancing der Beträge, fertige Grafik.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `teig-ausrollen`: 3 Tipps, Doppeltipp für Ballen und Sauce
- `pizza-belegen`: mehr Zutaten, Doppeltipp auf Zutaten
- `pizza-backen`: Doppeltipp auf die belegte Pizza, Backleisten
- `bestellung`: Das Ergebnis rückt unter die Backleisten

## Impact

Spielregeln in `src/core/`, Spielszene, Unit- und Browser-Tests.

## Annahmen

- Für die Schaufel genügt weiter ein Tipp.
- Ein Doppeltipp auf Schimmel verdirbt die Pizza genauso wie ein Wisch.
- Die Backleisten sind nur Anzeige. Abgefertigt wird am Ofen.
