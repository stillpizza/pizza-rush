## ADDED Requirements

### Requirement: Ansturm im endlosen Spiel
Nach je zehn verkauften Pizzen SHALL mit dem nächsten Kunden ein Ansturm beginnen und sechs Kunden dauern, verpasste mitgezählt. Beim Ansturm SHALL genau eines anders sein: Kunden kommen zu zweit, sie kommen zu dritt, keiner bestellt Fleisch, oder jeder zweite hat es eilig. Jede Art SHALL einmal vorkommen, bevor sich eine wiederholt, in zufälliger Reihenfolge. An Arbeitstagen SHALL es keinen geben.

#### Scenario: Der erste Ansturm
- **WHEN** der Spieler im endlosen Spiel die zehnte Pizza verkauft hat und der nächste Kunde kommt
- **THEN** beginnt ein Ansturm, und nach sechs Kunden ist er vorbei

#### Scenario: Zu zweit
- **WHEN** beim Ansturm Kunden zu zweit kommen
- **THEN** kommt der zweite 2 Sekunden nach dem ersten, und danach ist so lange Ruhe, dass im Mittel nicht mehr Kunden kommen als sonst

#### Scenario: Keiner isst Fleisch
- **WHEN** beim Ansturm keiner Fleisch isst
- **THEN** bestellt keiner der sechs Kunden Salami oder Speck

#### Scenario: Vier nacheinander
- **WHEN** ein Spiel vier Anstürme lang dauert
- **THEN** war jeder anders

### Requirement: Ansturm kündigt sich an
Beginnt ein Ansturm, SHALL auf jeder Station und beim Schneiden 4 Sekunden lang ein Schild unter den Bestellzetteln sagen, was anders ist. Steht dort schon die Meldung für verpasste Kunden, SHALL es darunter stehen.

#### Scenario: Beim Zubereiten
- **WHEN** der Spieler eine Pizza belegt und Kunden zu zweit zu kommen beginnen
- **THEN** steht dort „Ansturm: Kunden kommen zu zweit“, und nach 4 Sekunden ist das Schild weg
