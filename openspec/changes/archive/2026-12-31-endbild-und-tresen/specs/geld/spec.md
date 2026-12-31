# Spec Delta

## MODIFIED Requirements

### Requirement: Spielende
Liegt das Konto unter 2 $ und ist weder ein Teig im Ausrollbereich noch eine Pizza im Ofen, an der Station Anrichten oder zum Abholen bereit, ist der Spieler pleite. Im endlosen Spiel SHALL es damit vorbei sein und zeigen, wie viele Pizzen verkauft wurden, dazu die Knöpfe „Noch einmal“ und „Zum Start“.

#### Scenario: Kein Geld mehr
- **WHEN** das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheinen auf jeder Station „Spiel vorbei“ und die Zahl der verkauften Pizzen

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
- **WHEN** der Spieler auf dem Endbild neben die Knöpfe und Schalter tippt
- **THEN** bleibt das Ergebnis stehen

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Noch einmal“ oder „Zum Start“ schnell zweimal antippt
- **THEN** ist nur das neue Spiel oder der Startbildschirm zu sehen, und der zweite Tipp löst dort nichts aus
