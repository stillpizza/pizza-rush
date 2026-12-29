# Proposal

## Why

Geübte Spieler gehen nicht mehr pleite. Dem Spiel fehlen ein Ziel und ein Ende (Issue #80). Erster Schritt zur Story (Issue #78).

## What Changes

- **Startbildschirm:** Zwei Knöpfe, „Story“ und „Endloses Spiel“. Das endlose Spiel bleibt, wie es ist.
- **Arbeitstag:** „Story“ beginnt einen Tag mit 20 $ und 8 Kunden. Er endet, wenn alle bezahlt haben oder verpasst sind, oder mit der Pleite. Wie viele noch kommen, steht nirgends.
- **Verpasste Kunden:** Stehen schon vier in der Schlange, geht der nächste gleich weiter. Er zählt als nicht erfüllte Bestellung, und sein Gewinn fehlt.
- **Sterne:** Es zählt nur der Gewinn des Tages. Ab 16 $ gibt es einen Stern, ab 28 $ zwei, ab 40 $ drei. Darunter ist der Tag nicht geschafft.
- **Tagesabschluss:** Eine Zusammenfassung zeigt Sterne, Bestellungen, Einnahmen, Ausgaben und Gewinn. Von dort geht es noch einmal in den Tag oder zur Startseite.

**Nicht dabei:** Karte, weitere Tage, gespeicherter Fortschritt, „Details“ mit Belegen. Das folgt später.

## Capabilities

### New Capabilities

- `arbeitstag`: Ablauf, Ende, Sterne und Tagesabschluss

### Modified Capabilities

- `geld`: Das bisherige Spielende gilt nur im endlosen Spiel
- `pause`: Neu starten und beenden am Arbeitstag
- `pizza-belegen`: Auswahl auf dem Startbildschirm
- `tresen`: Zahl der Kunden am Arbeitstag begrenzt

## Impact

Startbildschirm, Spielregeln, Endbild, Texte, Tests, `docs/spielidee.md`.

## Annahmen

- Tempo, Zutaten und Preise sind wie im endlosen Spiel.
- Verpasste Kunden stehen erst im Tagesabschluss.
- Musik und Schlussklang sind wie am Spielende.
