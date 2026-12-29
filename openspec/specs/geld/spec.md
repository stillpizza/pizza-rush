# geld Specification

## Purpose

Beschreibt, was Pizzen kosten und einbringen, wie sich das Konto des Spielers ändert und wann das Spiel vorbei ist.

## Requirements

### Requirement: Konto anzeigen
Der Spieler SHALL ein Konto in ganzen Dollar haben, das mit 20 $ beginnt und auf jeder Station oben links im Bild steht. Beim Schneiden SHALL es ausgeblendet sein.

#### Scenario: Spielbeginn
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Konto 20 $

#### Scenario: Änderung
- **WHEN** sich das Konto ändert
- **THEN** zeigt es sofort den neuen Stand, und darunter ist kurz der Betrag zu sehen, zum Beispiel „−1 $“ oder „+13 $“

### Requirement: Boden und Zutaten kosten Geld
Ein Boden SHALL 2 $ kosten, sobald sein Teigballen im Ausrollbereich liegt, jede Zutat 1 $, sobald sie auf der Pizza landet, und jedes Extra 1 $, sobald seine ganze Portion darauf ist.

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

#### Scenario: Extra
- **WHEN** das Konto 15 $ zeigt und der Spieler eine ganze Portion Basilikum auf der Pizza verstreut
- **THEN** zeigt es 14 $

#### Scenario: Extra angefangen
- **WHEN** das Konto 15 $ zeigt und der Spieler nur die halbe Portion Basilikum verstreut
- **THEN** zeigt es weiter 15 $

### Requirement: Verkauf bringt Geld
Eine abkassierte Pizza SHALL 4 $ plus 2 $ für jede bestellte Portion und jedes bestellte Extra einbringen, abzüglich 3 $ je Fehler, aber nie weniger als 0 $. Ein Fehler ist jede fehlende, falsche oder überzählige Portion, jedes fehlende oder falsche Extra, eine falsche Stückzahl, eine falsche Backstufe und ein Kunde, der nicht mehr zufrieden ist. Dazu SHALL es Trinkgeld geben: 3 $ ohne Fehler, 1 $ bei ein oder zwei Fehlern, sonst keins.

#### Scenario: Perfekt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler sie genau so in der gewünschten Backstufe bei einem zufriedenen Kunden abkassiert
- **THEN** steigt das Konto um 13 $, davon sind 3 $ Trinkgeld

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der abkassierten Pizza 1 Tomate, 2 Käse und 1 Speck liegen, in der falschen Backstufe
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Zu viele Fehler
- **WHEN** 1 Tomate und 1 Käse bestellt sind und auf der abkassierten Pizza 5 Pilze liegen, in der gewünschten Backstufe und bei einem zufriedenen Kunden
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Falsche Backstufe
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und bei einem zufriedenen Kunden nur die Backstufe nicht stimmt
- **THEN** zahlt er 8 $ statt 13 $, davon ist 1 $ Trinkgeld

#### Scenario: Zwei Fehler
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden nur das Basilikum und die Schnitte fehlen
- **THEN** zahlt er 7 $, davon ist 1 $ Trinkgeld

#### Scenario: Drei Fehler
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden das Basilikum, die Schnitte und 1 Tomate fehlen
- **THEN** zahlt er 3 $ und kein Trinkgeld

#### Scenario: Kunde musste warten
- **WHEN** eine sonst perfekte Pizza mit 2 Tomaten und 1 Käse bei einem ungeduldigen und eine bei einem verärgerten Kunden abkassiert wird
- **THEN** zahlt jeder von beiden 8 $ statt 13 $, davon ist 1 $ Trinkgeld

#### Scenario: Gescheitert
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ändert sich das Konto nicht, und Boden und Zutaten bleiben bezahlt

#### Scenario: Mit Extra
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 15 $, davon sind 3 $ Trinkgeld

#### Scenario: Extra vergessen
- **WHEN** nur das bestellte Basilikum fehlt
- **THEN** zahlt der zufriedene Kunde 10 $ statt 15 $, davon ist 1 $ Trinkgeld

#### Scenario: Nicht fertig geschnitten
- **WHEN** 8 Stücke bestellt sind und nur Schnitte fehlen, egal wie viele
- **THEN** zahlt der zufriedene Kunde 5 $ weniger als für die perfekte Pizza

#### Scenario: Zwei Extras
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 17 $, davon sind 3 $ Trinkgeld

### Requirement: Spielende
Liegt das Konto unter 2 $ und ist weder ein Teig im Ausrollbereich noch eine Pizza im Ofen, an der Station Fertig oder zum Abholen bereit, SHALL das Spiel vorbei sein und zeigen, wie viele Pizzen verkauft wurden.

#### Scenario: Kein Geld mehr
- **WHEN** das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheinen auf jeder Station „Spiel vorbei“ und die Zahl der verkauften Pizzen

#### Scenario: Noch eine Pizza im Ofen
- **WHEN** das Konto −2 $ zeigt und noch eine Pizza im Ofen liegt
- **THEN** geht das Spiel weiter, auch während sie an der Station Fertig liegt oder zum Abholen bereitsteht, bis sie abkassiert oder weggeworfen ist

#### Scenario: Pizza verloren
- **WHEN** das Konto 1 $ zeigt, noch Zutaten in den Schalen liegen und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** ist das Spiel trotz Vorrat vorbei

#### Scenario: Neu starten
- **WHEN** das Spiel seit mindestens 1 Sekunde vorbei ist und der Spieler neben die Schalter für Geräusche und Musik tippt oder die Leertaste drückt
- **THEN** beginnt ein neues Spiel mit 20 $, leerem Ofen, ohne Bestellzettel und mit einem neuen Kunden am Tresen

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde nach dem Spielende tippt
- **THEN** bleibt das Ergebnis stehen
