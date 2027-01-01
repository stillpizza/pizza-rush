## ADDED Requirements

### Requirement: Letzte Spiele
Die letzten zehn beendeten endlosen Spiele SHALL auf dem Gerät gespeichert bleiben, auch ohne verkaufte Pizza. Auf der Tafel mit dem Highscore SHALL der Knopf „Letzte Spiele“ sie zeigen, das neueste oben, je mit Datum, Minuten, Gewinn und Zahl der Bestellungen. Der Knopf „Highscore“ SHALL zurückführen.

#### Scenario: Elf Spiele
- **WHEN** der Spieler elf Spiele beendet hat und „Letzte Spiele“ antippt
- **THEN** stehen dort die letzten zehn, das neueste oben

#### Scenario: Doppeltipp
- **WHEN** der Spieler „Letzte Spiele“ doppelt antippt
- **THEN** sind die letzten Spiele zu sehen und nicht gleich wieder der Highscore

#### Scenario: Spiele von früher
- **WHEN** nur Spiele aus der Zeit vor dieser Liste gespeichert sind
- **THEN** stehen dort die besten von ihnen, nach Datum geordnet

## MODIFIED Requirements

### Requirement: Einzelheiten und Top 5
Ein Tipp auf das Schild SHALL eine Tafel öffnen: oben das beste Spiel mit Pizzen, Datum, Dauer, perfekten Pizzen, Pizzen mit Fehlern, verbrannten Pizzen, Einnahmen und Gewinn, darunter die Top 5 mit Datum, Minuten, Gewinn und Zahl der Bestellungen. „Schließen“ oder die Esc-Taste SHALL sie schließen.

#### Scenario: Zwei Spiele
- **WHEN** erst zwei Spiele gezählt haben und der Spieler das Schild antippt
- **THEN** stehen in den Top 5 zwei Spiele, und die Plätze 3 bis 5 zeigen einen Strich

#### Scenario: Heute gespielt
- **WHEN** ein Spiel der Top 5 von heute und eines vom 30. Dezember ist
- **THEN** steht beim ersten „heute“ und beim zweiten „30. Dez.“

#### Scenario: Dahinter passiert nichts
- **WHEN** die Tafel offen ist und der Spieler daneben tippt oder die Leertaste drückt
- **THEN** bleibt sie offen, und es beginnt kein Spiel

#### Scenario: Dauer nicht gespeichert
- **WHEN** ein Spiel der Top 5 aus der Zeit vor Version 0.39.0 stammt
- **THEN** steht bei seiner Dauer ein Strich
