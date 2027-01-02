## MODIFIED Requirements

### Requirement: Die fünf besten Spiele bleiben gespeichert
Jedes beendete endlose Spiel mit mindestens einer verkauften Pizza SHALL zählen, außer im Entwicklermodus. Die fünf besten SHALL auf dem Gerät gespeichert bleiben. Es SHALL die Zahl der verkauften Pizzen entscheiden, mit und ohne Fehler zusammen, bei Gleichstand der Gewinn, danach das ältere Spiel.

#### Scenario: Neu geladen
- **WHEN** ein Spiel mit 12 verkauften Pizzen endet und der Spieler die Seite neu lädt
- **THEN** steht auf dem Startbildschirm der Highscore 12

#### Scenario: Gleich viele Pizzen
- **WHEN** zwei Spiele je 20 Pizzen verkauft haben, das erste mit 50 $ und das zweite mit 60 $ Gewinn
- **THEN** steht das zweite in den Top 5 vor dem ersten

#### Scenario: Sechstes Spiel
- **WHEN** Spiele mit 10, 20, 30, 40 und 50 Pizzen gespeichert sind und eines mit 15 endet
- **THEN** zeigen die Top 5 die Spiele mit 50, 40, 30, 20 und 15

#### Scenario: Abgebrochen
- **WHEN** der Spieler nach 30 verkauften Pizzen im Pause-Menü „Spiel beenden“ oder „Neu starten“ bestätigt
- **THEN** ist der Highscore unverändert

#### Scenario: Nichts verkauft
- **WHEN** ein endloses Spiel ohne verkaufte Pizza endet
- **THEN** ist der Highscore unverändert

#### Scenario: Neue Story
- **WHEN** der Highscore 12 ist und der Spieler „Ja, neues Spiel starten“ oder „Tutorials zurücksetzen“ antippt
- **THEN** ist der Highscore weiterhin 12

#### Scenario: Zwei Tabs
- **WHEN** das Spiel in zwei Tabs offen ist und erst im einen ein Spiel mit 20 und dann im anderen eines mit 15 Pizzen endet
- **THEN** sind beide gespeichert, und der Highscore ist 20

#### Scenario: Entwicklermodus
- **WHEN** der Highscore 12 ist und im Entwicklermodus ein Spiel mit 20 verkauften Pizzen endet
- **THEN** ist der Highscore weiterhin 12, und das Spiel steht nicht unter „Letzte Spiele“
