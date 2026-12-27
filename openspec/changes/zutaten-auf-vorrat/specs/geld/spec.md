# Spec Delta

## MODIFIED Requirements

### Requirement: Konto anzeigen
Der Spieler SHALL ein Konto in ganzen Dollar haben, das mit 20 $ beginnt und auf jeder Station oben links im Bild steht. Beim Schneiden SHALL es ausgeblendet sein.

#### Scenario: Spielbeginn
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Konto 20 $

#### Scenario: Änderung
- **WHEN** sich das Konto ändert
- **THEN** zeigt es sofort den neuen Stand, und darunter ist kurz der Betrag zu sehen, zum Beispiel „−1 $“ oder „+13 $“

### Requirement: Boden und Zutaten kosten Geld
Ein Boden SHALL 2 $ kosten, sobald sein Teigballen im Ausrollbereich liegt, und jede Zutat 1 $, sobald sie auf der Pizza landet.

#### Scenario: Boden
- **WHEN** das Konto 20 $ zeigt und der Spieler einen Teigballen im Ausrollbereich ablegt
- **THEN** zeigt es 18 $

#### Scenario: Zutaten
- **WHEN** das Konto 18 $ zeigt und drei Zutaten auf der Pizza landen
- **THEN** zeigt es 15 $

#### Scenario: Nicht auf der Pizza
- **WHEN** der Spieler Zutaten schneidet und sie in den Schalen liegen bleiben
- **THEN** ändert sich das Konto nicht

#### Scenario: Überladen
- **WHEN** auf der Pizza 8 Portionen liegen und der Spieler noch eine auflegen will
- **THEN** ändert sich das Konto nicht

#### Scenario: Schimmel
- **WHEN** der Spieler beim Schneiden durch Schimmel wischt
- **THEN** sinkt der Vorrat, aber das Konto ändert sich nicht

#### Scenario: Ins Minus
- **WHEN** das Konto 0 $ zeigt und eine Zutat auf der Pizza landet
- **THEN** zeigt es −1 $, und das Spiel geht weiter

### Requirement: Spielende
Liegt das Konto unter 2 $ und ist weder ein Teig im Ausrollbereich noch eine Pizza im Ofen oder zum Abholen bereit, SHALL das Spiel vorbei sein und zeigen, wie viele Pizzen verkauft wurden.

#### Scenario: Kein Geld mehr
- **WHEN** das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheinen auf jeder Station „Spiel vorbei“ und die Zahl der verkauften Pizzen

#### Scenario: Noch eine Pizza im Ofen
- **WHEN** das Konto −2 $ zeigt und noch eine Pizza im Ofen liegt
- **THEN** geht das Spiel weiter, auch während sie zum Abholen bereitsteht, bis sie abkassiert oder weggeworfen ist

#### Scenario: Pizza verloren
- **WHEN** das Konto 1 $ zeigt, noch Zutaten in den Schalen liegen und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** ist das Spiel trotz Vorrat vorbei

#### Scenario: Neu starten
- **WHEN** das Spiel seit mindestens 1 Sekunde vorbei ist und der Spieler neben die Schalter für Geräusche und Musik tippt oder die Leertaste drückt
- **THEN** beginnt ein neues Spiel mit 20 $, leerem Ofen, ohne Bestellzettel und mit einem neuen Kunden am Tresen

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde nach dem Spielende tippt
- **THEN** bleibt das Ergebnis stehen
