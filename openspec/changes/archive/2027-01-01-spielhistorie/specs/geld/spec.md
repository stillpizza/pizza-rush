## MODIFIED Requirements

### Requirement: Kassenbon im endlosen Spiel
Der Kassenbon SHALL von oben hereinlaufen und zeigen: in einer eigenen Zeile die Dauer in Minuten, perfekte Pizzen, Pizzen mit Fehlern, verbrannte Pizzen, verpasste Kunden, Einnahmen mit dem Anteil Trinkgeld, Ausgaben, Gewinn und groß die Zahl der Bestellungen, also aller verkauften Pizzen. Darunter SHALL der Vergleich mit dem Highscore stehen.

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
- **THEN** steht auf dem Bon bei „Dauer“ „9 Min.“
