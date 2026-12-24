# Proposal

## Why

Mehr als eine Pizza gleichzeitig im Ofen ist kaum zu schaffen: Der Boden dauert zu lange, passende Zutaten kommen zu selten, und die Hand verdeckt die Backstufen (Issue #23).

## What Changes

- **Boden:** 3 statt 6 Tipps rollen den Teig aus.
- **Mehr Zutaten:** Alle 1 bis 1,3 Sekunden fliegen zwei oder drei statt ein oder zwei, über drei Bahnen und in unterschiedlicher Höhe. Schimmel kommt so oft wie bisher.
- **Doppeltipp für alles:** Teigballen, Sauce, Zutat slicen, Pizza in den Ofen. Ziehen und Wischen bleiben. Abfertigen kann es schon.
- **Schaufel:** Sie funktioniert wie die Kelle: zur Pizza ziehen oder doppelt antippen. Ein einzelner Tipp reicht nicht mehr.
- **Backleisten:** Über jedem belegten Ofenplatz steht ganz oben im Bild eine Leiste mit den fünf Backstufen. Ein Zeiger wandert darüber, der Wunsch ist markiert, und bei Treffer leuchtet sie gelb.

**Nicht dabei:** Sounds, Level und steigende Schwierigkeit, Balancing der Beträge, fertige Grafik.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `teig-ausrollen`: 3 Tipps, Doppeltipp für Ballen und Sauce
- `pizza-belegen`: mehr Zutaten, Doppeltipp auf Zutaten
- `pizza-backen`: Schaufel ziehen oder doppelt antippen, Doppeltipp auf die belegte Pizza, Backleisten
- `bestellung`: Das Ergebnis rückt unter das Konto
- `geld`: Das Konto wechselt nach rechts

## Impact

Spielregeln in `src/core/`, Spielszene, Unit- und Browser-Tests.

## Annahmen

- Die Leertaste bleibt ein einzelner Druck.
- Ein Doppeltipp auf Schimmel verdirbt die Pizza genauso wie ein Wisch.
- Die Backleisten sind nur Anzeige. Abgefertigt wird am Ofen.
