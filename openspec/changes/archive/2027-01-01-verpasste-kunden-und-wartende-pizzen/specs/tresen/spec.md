## ADDED Requirements

### Requirement: Verpasste Kunden sind zu bemerken
Geht ein Kunde an der vollen Schlange vorbei, SHALL das auf jeder Station und beim Schneiden 2,5 Sekunden lang in Rot dastehen: im endlosen Spiel als „Verpasst 3/10“, am Arbeitstag als „Kunde verpasst“. Ist der Spieler am Tresen, SHALL der Kunde hinter der Schlange zu sehen sein, wie er verärgert weitergeht.

#### Scenario: Beim Zubereiten
- **WHEN** der Spieler im endlosen Spiel eine Pizza belegt und der erste Kunde vorbeigeht
- **THEN** steht unter den Zetteln rot „Verpasst 1/10“ und verschwindet nach 2,5 Sekunden

#### Scenario: Am Arbeitstag
- **WHEN** am Tag 1.5 ein Kunde vorbeigeht
- **THEN** steht dort „Kunde verpasst“, ohne Zahl

#### Scenario: Am Tresen
- **WHEN** der Spieler am Tresen ist und ein Kunde die volle Schlange sieht
- **THEN** kommt er hinter der Schlange bis zur Mitte, schaut verärgert und geht nach rechts aus dem Bild

## MODIFIED Requirements

### Requirement: Verpasste Kunden im endlosen Spiel
Stehen links schon vier Kunden, wenn im endlosen Spiel der nächste kommt, SHALL dieser weitergehen und verpasst sein. Ab dem ersten SHALL am Tresen stehen, wie viele von 10 schon verpasst sind. Am Arbeitstag SHALL keine solche Zahl stehen.

#### Scenario: Noch keiner verpasst
- **WHEN** ein endloses Spiel beginnt
- **THEN** ist am Tresen keine Anzeige für verpasste Kunden zu sehen

#### Scenario: Drei verpasst
- **WHEN** im endlosen Spiel drei Kunden an der vollen Schlange vorbeigegangen sind
- **THEN** steht am Tresen „Verpasst 3/10“
