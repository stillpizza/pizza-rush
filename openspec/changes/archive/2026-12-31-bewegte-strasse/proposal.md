# Proposal

## Why

Die Straße hinter dem Tresen ist ein festes Bild. Der PO wünscht sich Bewegung im Hintergrund wie im Prototyp des Food Trucks: New Yorker Taxis, Wolken, Passanten, jemand mit Hund (Issue #104).

## What Changes

- **Am Tresen:** Taxis, ein Bus und Autos fahren hinter den Kunden vorbei. Auf der anderen Straßenseite gehen Passanten, manche mit Hund. Wolken ziehen, aus dem Gully dampft es.
- **Auf dem Startbildschirm:** dieselbe Straße hinter Schild und Food Truck. Das Schild ist dafür flacher.
- **Ruhig:** nie mehr als zwei Fahrzeuge je Spur, dazwischen ist die Straße auch einmal leer.
- **Weniger Bewegung:** Wer das am Gerät eingestellt hat, sieht ein stehendes Bild.

**Nicht dabei:** Geräusche vom Verkehr, Bewegung auf der Karte und an den anderen Stationen, Wetter, Tageszeiten, jeder Einfluss auf Kunden, Geld oder Zeit.

## Capabilities

### New Capabilities

- `strasse`: Was sich im Hintergrund bewegt und was dabei nicht stören darf.

### Modified Capabilities

Keine.

## Impact

Tresen, Startbildschirm, deren Bilder, `docs/stil.md`, `docs/spielidee.md`, `docs/quellen.md`, Tests.

## Annahmen

- Alles bleibt stumm, weil der PO Dauergeräusche abgelehnt hat.
- Der Verkehr läuft nach einem festen Fahrplan, der sich wiederholt.
- Ob es auf dem iPhone flüssig bleibt und nicht ablenkt, prüft der PO.
