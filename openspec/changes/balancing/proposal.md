# Proposal

## Why

Man kann heute praktisch nicht verlieren, und das Spiel wird nie schwerer (Issue #19). Sogar wer nur eine Zutat auflegt und nie schneidet, macht Gewinn. Geübte Spieler haben Leerlauf.

## What Changes

- **Das Tempo steigt, bleibt aber schaffbar:** Am Anfang kommen die Kunden wie heute, im Mittel alle 22 Sekunden. Mit jeder verkauften Pizza wird der Abstand 0,15 Sekunden kürzer, nach 20 Pizzen ist mit 19 Sekunden das höchste Tempo erreicht. Dort hat ein geübter Spieler fast immer zu tun und kann trotzdem alle zufrieden bedienen.
- **Jeder Fehler kostet 3 $ statt 2 $.** Neu zählen auch die falsche Backstufe und zu langes Warten als Fehler.
- **Trinkgeld in drei Stufen:** 3 $ ohne Fehler, 1 $ bei ein oder zwei Fehlern, sonst keins.
- **Rechnung:** Hat der Kunde zu lange gewartet, steht es dort. Zahlt er kein Trinkgeld, steht dort „0 $“ in Rot.

**Nicht dabei:** Level und weitere Herausforderungen, die kommen nach dem Grundspiel. Startgeld, Kosten, Grundpreis, Geduld, Backzeiten, Schimmel und Bestellungen bleiben.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `tresen`: Abstand zwischen den Kunden, Zeilen auf der Rechnung
- `geld`: Abzüge und Trinkgeld

## Impact

Spielregeln für Kunden und Geld, Rechnung am Tresen, Tests, `docs/spielidee.md`.

## Annahmen

- „Zu lange“ heißt: Der Kunde ist nicht mehr zufrieden, also nach 90 Sekunden. Ob er ungeduldig oder verärgert ist, macht beim Geld keinen Unterschied.
- Ein neues Spiel beginnt wieder mit dem Anfangstempo.
