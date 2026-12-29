# Proposal

## Why

Man kann heute praktisch nicht verlieren, und das Spiel wird nie schwerer (Issue #19). In einer Simulation macht sogar Gewinn, wer nur eine Zutat auflegt, nie schneidet und nicht auf die Backstufe achtet. Geübte Spieler haben dagegen Leerlauf.

## What Changes

- **Das Tempo steigt:** Am Anfang kommt etwa alle 24 Sekunden ein Kunde, also etwas ruhiger als heute. Mit jeder verkauften Pizza wird der Abstand eine halbe Sekunde kürzer, bis zu 12 Sekunden nach 24 Pizzen. Wer langsamer spielt, bekommt das Tempo auch langsamer zu spüren.
- **Fehler kosten mehr:** 3 $ statt 2 $ je Fehler.
- **Trinkgeld nur für gute Pizzen:** Ab drei Fehlern gibt es keins, auch bei richtiger Backstufe.

**Nicht dabei:** Startgeld, Kosten, Grundpreis, Höhe des Trinkgelds, Geduld und Backzeiten bleiben. Auch die Bestellungen werden nicht schwieriger. Keine Anzeige für das Tempo, keine Level.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `tresen`: Abstand zwischen den Kunden hängt von den verkauften Pizzen ab
- `geld`: Abzug je Fehler und Bedingung für Trinkgeld

## Impact

Spielregeln für Kunden und Geld, Tests, `docs/spielidee.md`. Am Aussehen ändert sich nichts.

## Annahmen

- Eine falsche Backstufe kostet weiter nur das Trinkgeld.
- Ein neues Spiel beginnt wieder ruhig.
