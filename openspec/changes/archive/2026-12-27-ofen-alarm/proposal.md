# Proposal

## Why

Backt eine Pizza zu lange, warnt nichts: Das grüne Leuchten geht aus, und kurz darauf ist sie verbrannt. Der Spieler kann sie nicht mehr retten und mit Abzug verkaufen (Issue #61).

## What Changes

- **Genau richtig:** grün wie bisher.
- **Zu lange:** Die Pizza und ihr Tacho leuchten pulsierend rot, und Rauch steigt auf. Er wird dichter, je näher das Verbrennen rückt.
- **Überall zu sehen:** Auf den anderen Stationen wird der Ofen-Knopf rot und zeigt ein Ausrufezeichen statt der Zahl. Beim Schneiden macht das der Knopf „Fertig“.
- **Zu hören:** Die Glocke läutet einmal doppelt. Kein Dauergeräusch.
- **Kross:** Danach ist die Pizza sofort verbrannt. Hier kommt der Alarm deshalb 3 Sekunden vorher, und sie zählt dann noch als genau richtig.

**Nicht dabei:** andere Backzeiten und Preise. Der Überblick über Bestellungen bleibt, wie er ist (#62).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pizza-backen`: neuer Alarm im Ofen
- `stationen`: Alarm am Ofen-Knopf
- `zutaten-schneiden`: Alarm an „Fertig“
- `ton`: Glocke läutet doppelt

## Impact

Backregeln, Ansichten Ofen und Schneiden, Knöpfe der Stationen, ein Klang, vier Bilder, Tests, `docs/spielidee.md`, `docs/stil.md`, `docs/quellen.md`.

## Annahmen

- Ist eine Pizza genau richtig und eine andere zu lange drin, zeigen die Knöpfe den Alarm.
- Ist die Pizza verbrannt, endet der Alarm. Zu retten ist dann nichts mehr.
