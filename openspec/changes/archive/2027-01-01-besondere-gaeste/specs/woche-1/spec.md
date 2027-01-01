## ADDED Requirements

### Requirement: Eilige Kunden ab Freitag
An den Tagen 1.5 und 1.6 SHALL es unter den ersten vier und unter den letzten vier Kunden je einer eilig haben, am Tag 1.7 unter den ersten fünf und unter den vier danach je einer. Der erste Kunde des Tages und der erste der zweiten Hälfte SHALL es nie eilig haben. An den anderen Tagen und im endlosen Spiel SHALL es niemand eilig haben.

#### Scenario: Freitag
- **WHEN** der Tag 1.5 60-mal gespielt wird
- **THEN** haben es jedes Mal genau zwei der acht Kunden eilig, nie der erste und nie der fünfte

#### Scenario: Donnerstag
- **WHEN** der Spieler den Tag 1.4 spielt
- **THEN** hat es niemand eilig

### Requirement: Restaurantkritik am Sonntag
Der zehnte und letzte Kunde am Tag 1.7 SHALL von der Zeitung sein.

#### Scenario: Letzter Gast
- **WHEN** am Tag 1.7 der letzte Kunde kommt
- **THEN** trägt er den Notizblock
