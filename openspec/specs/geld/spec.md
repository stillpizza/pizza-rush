# geld Specification

## Purpose

Beschreibt, was Pizzen kosten und einbringen, wie sich das Konto des Spielers ändert und wann das Spiel vorbei ist.

## Requirements

### Requirement: Konto anzeigen
Der Spieler SHALL ein Konto in ganzen Dollar haben, das mit 20 $ beginnt. Es SHALL am Tresen auf einem Tablet zwischen den bestellenden und den abholenden Kunden stehen und nur dort zu sehen sein.

#### Scenario: Spielbeginn
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Konto 20 $

#### Scenario: Änderung
- **WHEN** das Konto 15 $ zeigt und der Spieler 11 $ kassiert
- **THEN** zeigt es sofort 26 $, und darüber ist kurz „+11 $“ zu sehen

#### Scenario: Andere Stationen
- **WHEN** das Konto 20 $ zeigt, der Spieler beim Zubereiten einen Boden für 2 $ ablegt und zum Tresen zurückkehrt
- **THEN** war das Konto beim Zubereiten nicht zu sehen, und am Tresen zeigt es 18 $

#### Scenario: Voller Tresen
- **WHEN** acht Kunden am Tresen stehen und ein Karton bereitsteht
- **THEN** verdeckt das Tablet weder ein Gesicht noch eine Bestellnummer noch den Karton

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
Eine abkassierte Pizza SHALL 5 $ plus 1 $ für jede bestellte Portion und jedes bestellte Extra einbringen, abzüglich 2 $ je Fehler, aber nie weniger als 0 $. Ein Fehler ist jede fehlende, falsche oder überzählige Portion, jedes fehlende oder falsche Extra, eine falsche Stückzahl, eine falsche Backstufe und ein Kunde, der nicht mehr zufrieden ist. Dazu SHALL es Trinkgeld geben: 3 $ ohne Fehler, 1 $ bei ein oder zwei Fehlern, sonst keins.

#### Scenario: Perfekt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler sie genau so in der gewünschten Backstufe bei einem zufriedenen Kunden abkassiert
- **THEN** steigt das Konto um 11 $, davon sind 3 $ Trinkgeld

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der abkassierten Pizza 1 Tomate, 2 Käse und 1 Speck liegen, in der falschen Backstufe
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Mit Extra
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 12 $, davon sind 3 $ Trinkgeld

#### Scenario: Zwei Extras
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 13 $, davon sind 3 $ Trinkgeld

#### Scenario: Falsche Backstufe
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und bei einem zufriedenen Kunden nur die Backstufe nicht stimmt
- **THEN** zahlt er 7 $ statt 11 $, davon ist 1 $ Trinkgeld

#### Scenario: Extra vergessen
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden nur das Basilikum fehlt
- **THEN** zahlt er 8 $ statt 12 $, davon ist 1 $ Trinkgeld

#### Scenario: Nicht fertig geschnitten
- **WHEN** 2 Tomaten, 1 Käse und 8 Stücke bestellt sind und einem zufriedenen Kunden nur Schnitte fehlen, egal wie viele
- **THEN** zahlt er 7 $ statt 11 $, davon ist 1 $ Trinkgeld

#### Scenario: Kunde musste warten
- **WHEN** eine sonst perfekte Pizza mit 2 Tomaten und 1 Käse bei einem ungeduldigen und eine bei einem verärgerten Kunden abkassiert wird
- **THEN** zahlt jeder von beiden 7 $ statt 11 $, davon ist 1 $ Trinkgeld

#### Scenario: Zwei Fehler
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und einem zufriedenen Kunden nur das Rucola und die Schnitte fehlen
- **THEN** zahlt er 7 $ statt 13 $, davon ist 1 $ Trinkgeld

#### Scenario: Drei Fehler
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und einem zufriedenen Kunden beide Extras und die Schnitte fehlen
- **THEN** zahlt er 4 $ und kein Trinkgeld

#### Scenario: Zu viele Fehler
- **WHEN** 1 Tomate und 1 Käse bestellt sind und auf der abkassierten Pizza 5 Pilze liegen, in der gewünschten Backstufe und bei einem zufriedenen Kunden
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Gewinn je Fehlerzahl
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, genau diese für zusammen 5 $ mit Boden auf der Pizza liegen und erst nur die Backstufe, dann auch der Schnitt und dann auch die Wartezeit nicht stimmt
- **THEN** bringt die Pizza mit einem Fehler 2 $ Gewinn, mit zweien 0 $ und mit dreien 3 $ Verlust

#### Scenario: Gescheitert
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ändert sich das Konto nicht, und Boden und Zutaten bleiben bezahlt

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
