## Why

Der PO möchte seine bisherigen Spiele nachsehen können und im Ergebnis und im Highscore lesen, wie lange ein Spiel gedauert hat (#163).

## What Changes

- Jeder Kassenbon hat eine eigene Zeile „Dauer“, auch am Ende eines Arbeitstags.
- Der Highscore zeigt die Dauer beim besten Spiel und in jeder Zeile der Top 5.
- Auf derselben Tafel führt „Letzte Spiele“ zu den letzten zehn endlosen Spielen.

Nicht dabei: Arbeitstage in der Liste, alte Kassenbons öffnen, Summen über alle Spiele (#81).

Annahmen, weil der PO das Paket vom 01.01.2027 ohne Rückfrage freigegeben hat: zehn Spiele, nur endlose, abgebrochene zählen nicht, volle Minuten ohne Sekunden. Bei Spielen von früher fehlt die Dauer, sie war nicht gespeichert.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `highscore`: Dauer und letzte Spiele
- `geld`: Dauer als eigene Zeile auf dem Kassenbon
- `arbeitstag`: Dauer auf dem Tagesabschluss

## Impact

Kassenbon, Tafel mit dem Highscore und was auf dem Gerät gespeichert ist.
