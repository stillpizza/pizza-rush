## Why

Im endlosen Spiel steigt bisher nur das Tempo. Der PO wünscht sich mehr Herausforderung (#148), die Besonderheiten der Story auch hier (#159), mehr Schimmel (#151) und größere Bestellungen, je weiter man kommt (#154).

## What Changes

- Nach je zehn verkauften Pizzen kommt ein Ansturm und dauert sechs Kunden. Es gibt vier: Kunden kommen zu zweit, in Wellen zu dritt, keiner isst Fleisch, oder jeder zweite hat es eilig. Erst kommt jeder einmal, dann geht es von vorn los.
- Ein Schild kündigt ihn auf jeder Station vier Sekunden lang an.
- Schimmel fliegt mit jeder verkauften Pizza öfter, bei der 40. doppelt so oft wie am Anfang.
- Ab der 20. verkauften Pizza bestellt jeder drei verschiedene Zutaten statt zwei oder drei.

Nicht dabei: Arbeitstage, mehr als drei Zutaten je Bestellung, mehr Extras zur Auswahl (#153), Schwierigkeitsgrade (#111), die Großbestellung (#95).

Der Simulator rechnet mit kürzeren Spielen: geübt 35 statt 40 Pizzen, schnell 52 statt 65. Alte Highscores sind also schwerer zu schlagen. Deshalb probiert der PO die Vorschau aus, bevor das live geht.

## Capabilities

### New Capabilities

- `ansturm`: wann ein Ansturm kommt, was dabei anders ist und wie er sich ankündigt

### Modified Capabilities

- `zutaten-schneiden`: Häufigkeit des Schimmels
- `bestellung`: Zahl der Zutaten

## Impact

Schlange, Bestellungen, Flugbahn des Schimmels und ein neues Schild auf allen Stationen. Arbeitstage bleiben, wie sie sind.
