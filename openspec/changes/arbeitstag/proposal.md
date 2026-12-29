# Proposal

## Why

Geübte Spieler gehen nicht mehr pleite. Dem Spiel fehlen ein Ziel und ein Ende (Issue #80). Das ist der erste Schritt zur Story mit Stadtkarte (Issue #78).

## What Changes

- **Startbildschirm:** Zwei Knöpfe, „Story“ und „Endloses Spiel“. Das endlose Spiel bleibt, wie es ist.
- **Arbeitstag:** „Story“ beginnt einen Tag mit 20 $ und genau 8 Kunden. Er endet, wenn der letzte bezahlt hat, oder mit der Pleite. Wie viele Kunden noch kommen, steht nirgends.
- **Sterne:** Es zählt nur der Gewinn des Tages. Ab 16 $ gibt es einen Stern, ab 28 $ zwei, ab 40 $ drei. Darunter ist der Tag nicht geschafft.
- **Tagesabschluss:** Eine Zusammenfassung zeigt Sterne, Bestellungen, Einnahmen, Ausgaben und Gewinn. Von dort geht es noch einmal in den Tag oder zur Startseite.

**Nicht dabei:** Karte, weitere Tage, gespeicherter Fortschritt, „Details“ mit Belegen. Sie folgen in den nächsten Schritten.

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
- Am Arbeitstag geht kein Kunde vorbei: Ist die Schlange voll, kommt er, sobald Platz ist.
- Musik und Schlussklang sind wie am Spielende.
