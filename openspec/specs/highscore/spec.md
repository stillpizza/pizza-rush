# highscore Specification

## Purpose

Wer das endlose Spiel spielt, soll sein bestes Ergebnis sehen und schlagen wollen. Die besten Spiele bleiben deshalb auf dem Gerät gespeichert.

## Requirements

### Requirement: Die fünf besten Spiele bleiben gespeichert
Jedes beendete endlose Spiel mit mindestens einer verkauften Pizza SHALL zählen. Die fünf besten SHALL auf dem Gerät gespeichert bleiben. Es SHALL die Zahl der verkauften Pizzen entscheiden, mit und ohne Fehler zusammen, bei Gleichstand der Gewinn, danach das ältere Spiel.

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

### Requirement: Highscore auf dem Startbildschirm
Gibt es einen Highscore, SHALL auf dem Startbildschirm unter „Pizza Rush“ ein Schild mit „Highscore“ und der Zahl hängen. Sein pinker Neonrand SHALL langsam heller und dunkler werden, höchstens einmal je Sekunde. Die Schrift SHALL immer gleich gut zu lesen sein.

#### Scenario: Noch kein Spiel
- **WHEN** noch kein endloses Spiel gezählt hat
- **THEN** ist kein Schild zu sehen

#### Scenario: Vor dem Öffnen
- **WHEN** „Tippen zum Öffnen“ zu sehen ist und der Spieler auf das Schild tippt
- **THEN** öffnet sich nur das Spiel

#### Scenario: Bewegung reduziert
- **WHEN** am Gerät „Bewegung reduzieren“ eingestellt ist
- **THEN** leuchtet der Neonrand gleichmäßig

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
