## MODIFIED Requirements

### Requirement: Spielende
Liegt das Konto unter 2 $ und ist weder ein Teig im Ausrollbereich noch eine Pizza im Ofen, an der Station Anrichten oder zum Abholen bereit, ist der Spieler pleite. Das endlose Spiel SHALL mit der Pleite oder mit dem zehnten verpassten Kunden sofort vorbei sein und einen Kassenbon zeigen, dazu die Knöpfe „Zum Start“ und „Noch einmal“.

#### Scenario: Kein Geld mehr
- **WHEN** das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheint auf jeder Station der Kassenbon, und darauf steht in Rot „Geschlossen: Pleite“

#### Scenario: Zehn Kunden verpasst
- **WHEN** im endlosen Spiel der zehnte Kunde verpasst ist und noch eine Pizza im Ofen liegt
- **THEN** erscheint der Kassenbon, und darauf steht in Rot „Geschlossen: 10 Kunden verpasst“

#### Scenario: Noch eine Pizza im Ofen
- **WHEN** das Konto −2 $ zeigt und noch eine Pizza im Ofen liegt
- **THEN** geht das Spiel weiter, auch während sie an der Station Anrichten liegt oder zum Abholen bereitsteht, bis sie abkassiert oder weggeworfen ist

#### Scenario: Pizza verloren
- **WHEN** das Konto 1 $ zeigt, noch Zutaten in den Schalen liegen und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** ist das Spiel trotz Vorrat vorbei

#### Scenario: Neu starten
- **WHEN** das Spiel seit mindestens 1 Sekunde vorbei ist und der Spieler „Noch einmal“ antippt oder die Leertaste drückt
- **THEN** beginnt ein neues endloses Spiel mit 20 $, leerem Ofen, ohne Bestellzettel und mit einem neuen Kunden am Tresen

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde nach dem Spielende tippt
- **THEN** bleibt das Ergebnis stehen

#### Scenario: Zum Start
- **WHEN** das Spiel seit mindestens 1 Sekunde vorbei ist und der Spieler „Zum Start“ antippt
- **THEN** ist der Startbildschirm mit seinen Knöpfen zu sehen

#### Scenario: Daneben getippt
- **WHEN** der Spieler neben die Knöpfe tippt
- **THEN** bleibt das Ergebnis stehen

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Noch einmal“ oder „Zum Start“ schnell zweimal antippt
- **THEN** ist nur das neue Spiel oder der Startbildschirm zu sehen, und der zweite Tipp löst dort nichts aus

## ADDED Requirements

### Requirement: Kassenbon im endlosen Spiel
Der Kassenbon SHALL von oben hereinlaufen und zeigen: Dauer in Minuten, perfekte Pizzen, Pizzen mit Fehlern, verbrannte Pizzen, verpasste Kunden, Einnahmen mit dem Anteil Trinkgeld, Ausgaben, Gewinn und groß die Zahl der Bestellungen, also aller verkauften Pizzen. Darunter SHALL der Vergleich mit dem Highscore stehen.

#### Scenario: Neuer Highscore
- **WHEN** der Highscore 41 ist und ein Spiel mit 38 perfekten Pizzen und 9 mit Fehlern endet
- **THEN** steht bei „Bestellungen“ groß 47, und danach landet der Stempel „Neuer Highscore!“ mit „Bisher 41“

#### Scenario: Kein neuer Highscore
- **WHEN** der Highscore 41 ist und ein Spiel mit 11 oder mit 41 verkauften Pizzen endet
- **THEN** steht dort „Bisheriger Highscore: 41“, ohne Stempel

#### Scenario: Erstes Spiel
- **WHEN** es noch keinen Highscore gibt und ein Spiel mit 13 verkauften Pizzen endet
- **THEN** landet der Stempel „Neuer Highscore!“ mit „Dein erstes Spiel“

#### Scenario: Nichts verkauft
- **WHEN** es noch keinen Highscore gibt und ein Spiel ohne verkaufte Pizza endet
- **THEN** steht bei „Bestellungen“ 0, ohne Stempel und ohne Highscore

#### Scenario: Pause zählt nicht
- **WHEN** ein Spiel 9 Minuten gelaufen ist und dazwischen 5 Minuten angehalten war
- **THEN** steht auf dem Bon „9 Min.“
