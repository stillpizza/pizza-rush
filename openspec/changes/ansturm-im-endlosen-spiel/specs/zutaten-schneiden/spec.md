## MODIFIED Requirements

### Requirement: Schimmel vermeiden
Zwischen den Zutaten SHALL gelegentlich Schimmel fliegen, frühestens nach 13 und spätestens nach 20 Zutaten. Im endlosen Spiel SHALL er mit jeder verkauften Pizza öfter fliegen, ab der 40. doppelt so oft. Trifft der Spieler ihn, SHALL der Vorrat jeder Zutat, die es schon gibt, um eine Portion sinken.

#### Scenario: Schimmel getroffen
- **WHEN** 3 Pilze, 4 Tomaten, kein Käse, 8 Speckstreifen und je 4 Portionen der übrigen Zutaten vorrätig sind und der Spieler durch Schimmel wischt oder ihn doppelt antippt
- **THEN** steht kurz „Schimmel! Überall −1“ im Bild, es bleiben 2 Pilze, 3 Tomaten, kein Käse, 7 Speckstreifen und je 3 Portionen der übrigen, und die Zutaten fliegen weiter

#### Scenario: Nicht getroffen
- **WHEN** der Schimmel vorbeifliegt
- **THEN** ändert sich nichts

#### Scenario: Häufigkeit
- **WHEN** 200 Zutaten geflogen sind
- **THEN** lagen zwischen zwei Mal Schimmel immer 13 bis 20 Zutaten

#### Scenario: Weit im endlosen Spiel
- **WHEN** im endlosen Spiel 40 Pizzen verkauft sind
- **THEN** liegen zwischen zwei Mal Schimmel 7 bis 10 Zutaten
