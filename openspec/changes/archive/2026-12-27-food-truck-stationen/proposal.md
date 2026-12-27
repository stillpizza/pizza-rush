# Proposal

## Why

Auf einem einzigen Bildschirm ist alles zu klein und zu eng. Der Prototyp hat gezeigt: Mit Stationen findet man sich sofort zurecht und behält mehrere Bestellungen im Griff (Issue #48).

## What Changes

- **Food Truck in New York** statt Backstube, ohne Deko neben Knöpfen (#44)
- **Drei Stationen**, unten mit einem Tipp erreichbar: Tresen, Zubereiten, Ofen
- **Mehrere Bestellungen** gleichzeitig. Kunden werden ungeduldig und geben dann weniger Trinkgeld.
- **Tresen** mit zwei Feldern: „Bestellen“ und „Abholen“. Du entscheidest, was zuerst drankommt (#42).
- **Bestellzettel** oben mit fortlaufenden Nummern (#40). Zutaten stehen nur auf dem Zettel, den du gerade belegst (#43). Antippen zeigt alle Details.
- **Ofen:** Ein Tacho an der Pizza ersetzt Backleiste, Pfeil und Bräunungssymbol. Ein Tipp holt sie heraus.

**Nicht dabei:** Zutaten auf Vorrat (#39), die Station „Fertig“ (#41), geschnittene Zutaten (#45), Pause-Menü (#49), Kunden, die gehen, endgültige Werte (#19).

## Capabilities

### New Capabilities

- `stationen`: Wechseln, Zahlen an den Knöpfen
- `tresen`: Kunden, Annehmen, Abkassieren, Geduld

### Modified Capabilities

- `bestellung`: mehrere Zettel, Nummern, Details
- `pizza-belegen`: Zutaten fliegen nur beim Zubereiten
- `pizza-backen`: Tacho, Knopf statt Schaufel, Herausholen
- `teig-ausrollen`: neue Arbeitsfläche
- `geld`: Dollar, Trinkgeld nach Geduld
- `ton`: Annehmen, neue Backzeiten

## Impact

Spielregeln, alle Ansichten, Bilder, Tests, `docs/stil.md`, `docs/spielidee.md`.

## Annahmen

- Eine Backstufe dauert 6 statt 4 Sekunden, denn man wechselt jetzt die Station.
- Die Stufen heißen Zart, Klassisch und Kross.
- Verbrannte Pizza kostet nicht den Kunden, sondern nur Material und Zeit.
