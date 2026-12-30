# Proposal

## Why

Die sieben Tage unterscheiden sich nur in Kundenzahl und Zielen. Wer neu ist, bekommt am Montag alles auf einmal, und danach kommt nichts mehr dazu (Issue #88, Teil 1 von 4).

## What Changes

- **Nach und nach:** Jeder Tag bringt neue Zutaten oder Extras. Der Montag beginnt mit vier Zutaten, am Sonntag sind alle da.
- **Mechaniken:** Montag nur der Grundablauf. Dienstag kommen Zutatenschneiden und die Stückzahl dazu, Mittwoch die Extras, Donnerstag die Bräunung nach Wunsch.
- **Besonderheiten:** Mittwoch viele Pizzen ohne Fleisch, Donnerstag Gäste zu zweit und viel kross, Sonntag Stoßzeiten.
- **Schwierigkeit:** 4, 5, 6, 7, 8, 8 und 10 Kunden, die von Tag zu Tag dichter kommen.
- **Tageskarte:** „Neu“ zeigt, was zum ersten Mal dabei ist.

**Nicht dabei:** eilige Kunden (#94), Großbestellung (#95), Restaurantkritik (#96), eine geführte Anleitung, Woche 2. Das endlose Spiel und die Preise bleiben gleich.

## Capabilities

### New Capabilities

- `woche-1`: was jeder Tag einführt, seine Gäste und sein Tempo

### Modified Capabilities

- `arbeitstag`, `karte`: Kundenzahl, Ziele, „Neu“
- `bestellung`, `tresen`, `zubereiten`, `zutaten-schneiden`, `pizza-fertigmachen`: am Arbeitstag nur, was es schon gibt

## Impact

Tage, Bestellungen, Vorrat, Kundenabstände, Tageskarte, Texte, Tests, `docs/spielidee.md`.

## Annahmen

- Gespeicherte Sterne bleiben, auch wenn sich Montag und Dienstag ändern.
- „Neu“ steht auch bei geschafften Tagen da.
- Am Montag gehen die Zutaten nicht aus.
