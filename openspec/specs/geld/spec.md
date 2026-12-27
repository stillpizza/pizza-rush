# geld Specification

## Purpose

Beschreibt, was Pizzen kosten und einbringen, wie sich das Konto des Spielers ändert und wann das Spiel vorbei ist.

## Requirements

### Requirement: Konto anzeigen
Der Spieler SHALL ein Konto in ganzen Dollar haben, das mit 20 $ beginnt und auf jeder Station oben links im Bild steht.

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
- **WHEN** eine Zutat vorbeifliegt, oder der Spieler durch eine wischt, während kein Boden mit Sauce bereitliegt
- **THEN** ändert sich das Konto nicht

#### Scenario: Überladen
- **WHEN** die Pizza mit der 9. Zutat überladen ist
- **THEN** sind Boden und alle 9 Zutaten bezahlt, und es kommt nichts dazu

#### Scenario: Schimmel
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler durch Schimmel wischt
- **THEN** sind Boden und 3 Zutaten bezahlt, und es kommt nichts dazu

#### Scenario: Ins Minus
- **WHEN** das Konto 0 $ zeigt und eine Zutat auf der Pizza landet
- **THEN** zeigt es −1 $, und das Spiel geht weiter

### Requirement: Verkauf bringt Geld
Eine abkassierte Pizza SHALL 4 $ plus 2 $ je bestelltem Stück einbringen, abzüglich 2 $ für jedes fehlende, falsche oder überzählige Stück, aber nie weniger als 0 $. Ist die gewünschte Backstufe getroffen, SHALL ein zufriedener Kunde zusätzlich 3 $, ein ungeduldiger 1 $ und ein verärgerter kein Trinkgeld geben.

#### Scenario: Perfekt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler sie genau so in der gewünschten Backstufe bei einem zufriedenen Kunden abkassiert
- **THEN** steigt das Konto um 13 $, davon sind 3 $ Trinkgeld

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der abkassierten Pizza 1 Tomate, 2 Käse und 1 Speck liegen, in der falschen Backstufe
- **THEN** steigt das Konto um 4 $, und es gibt kein Trinkgeld

#### Scenario: Zu viele Fehler
- **WHEN** 1 Tomate und 1 Käse bestellt sind und auf der abkassierten Pizza 5 Pilze liegen, in der gewünschten Backstufe und bei einem zufriedenen Kunden
- **THEN** ist der Preis 0 $, und das Konto steigt nur um 3 $ Trinkgeld

#### Scenario: Kunde musste warten
- **WHEN** eine perfekte Pizza für 10 $ bei einem ungeduldigen und eine bei einem verärgerten Kunden abkassiert wird
- **THEN** zahlt der ungeduldige 11 $ und der verärgerte 10 $

#### Scenario: Gescheitert
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ändert sich das Konto nicht, und Boden und Zutaten bleiben bezahlt

### Requirement: Spielende
Liegt das Konto unter 2 $ und ist weder ein Teig im Ausrollbereich noch eine Pizza im Ofen oder zum Abholen bereit, SHALL das Spiel vorbei sein und zeigen, wie viele Pizzen verkauft wurden.

#### Scenario: Kein Geld mehr
- **WHEN** das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheinen auf jeder Station „Spiel vorbei“ und die Zahl der verkauften Pizzen

#### Scenario: Noch eine Pizza im Ofen
- **WHEN** das Konto −2 $ zeigt und noch eine Pizza im Ofen liegt
- **THEN** geht das Spiel weiter, auch während sie zum Abholen bereitsteht, bis sie abkassiert oder weggeworfen ist

#### Scenario: Pizza verloren
- **WHEN** die letzte Pizza überladen wird oder verdirbt und das Konto danach unter 2 $ liegt
- **THEN** ist das Spiel vorbei, sobald der Hinweis „Überladen!“ oder „Verdorben!“ verschwunden ist

#### Scenario: Neu starten
- **WHEN** das Spiel seit mindestens 1 Sekunde vorbei ist und der Spieler neben die Schalter für Geräusche und Musik tippt oder die Leertaste drückt
- **THEN** beginnt ein neues Spiel mit 20 $, leerem Ofen, ohne Bestellzettel und mit einem neuen Kunden am Tresen

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde nach dem Spielende tippt
- **THEN** bleibt das Ergebnis stehen
