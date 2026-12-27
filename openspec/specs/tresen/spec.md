# tresen Specification

## Purpose

Beschreibt, wann Kunden an den Food Truck kommen, wie der Spieler Bestellungen annimmt und Pizzen abkassiert und wie lange die Kunden dabei geduldig bleiben.

## Requirements

### Requirement: Kunden stellen sich an
Zu Spielbeginn SHALL ein Kunde am Tresen stehen, nach 10 Sekunden der nächste kommen und danach alle 18 bis 26 Sekunden einer. Höchstens vier Kunden SHALL gleichzeitig auf ihre Bestellung warten.

#### Scenario: Die ersten Kunden
- **WHEN** seit Spielbeginn 11 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** warten zwei Kunden

#### Scenario: Volle Schlange
- **WHEN** vier Kunden warten und der nächste kommen würde
- **THEN** kommt keiner dazu

#### Scenario: Niemand geht
- **WHEN** ein Kunde 5 Minuten gewartet hat
- **THEN** steht er immer noch da

### Requirement: Annehmen oder abkassieren
Der Tresen SHALL zwei getrennte Felder nebeneinander zeigen: links „Bestellen“ mit dem vordersten wartenden Kunden, rechts „Abholen“ mit der Pizza, die am längsten bereitsteht. Der Spieler SHALL frei wählen, welches er zuerst bedient.

#### Scenario: Beides zugleich
- **WHEN** ein Kunde bestellen will und ein anderer seine Pizza abholt
- **THEN** sind beide Kunden und beide Felder zu sehen, links mit dem Knopf „Annehmen“ und rechts mit dem Knopf zum Kassieren

#### Scenario: Erst annehmen
- **WHEN** beide Felder belegt sind und der Spieler „Annehmen“ antippt
- **THEN** ist die Bestellung angenommen, und die Pizza rechts wartet weiter auf das Abkassieren

#### Scenario: Leeres Feld
- **WHEN** keine Pizza zum Abholen bereitsteht
- **THEN** steht im rechten Feld „Noch nichts fertig“, und dort ist kein Knopf

### Requirement: Bestellung annehmen
Das Feld „Bestellen“ SHALL Zutaten, Mengen und gewünschte Backstufe zeigen. Tippt der Spieler auf „Annehmen“, SHALL oben ein neuer Bestellzettel hängen und der nächste Kunde nach vorne rücken. Es SHALL höchstens vier Bestellzettel geben.

#### Scenario: Angenommen
- **WHEN** zwei Kunden warten und der Spieler „Annehmen“ antippt
- **THEN** hängt ein Bestellzettel mehr, und im Feld „Bestellen“ steht die Bestellung des zweiten Kunden

#### Scenario: Vier Bestellzettel
- **WHEN** schon vier Bestellzettel hängen
- **THEN** steht auf dem blassen Knopf „Erst ausliefern“, und ein Tipp darauf ändert nichts

### Requirement: Abkassieren
Das Feld „Abholen“ SHALL die Nummer der Bestellung, fehlende, falsche und überzählige Zutaten, das Ergebnis beim Backen, das Trinkgeld und den ganzen Betrag zeigen. Erst wenn der Spieler auf den Knopf mit dem Betrag tippt, SHALL der Kunde zahlen.

#### Scenario: Alles richtig
- **WHEN** Zutaten, Mengen und Backstufe genau passen und der Kunde 10 $ und 3 $ Trinkgeld zahlt
- **THEN** steht bei Belag und Backen „passt“, beim Trinkgeld „+3 $“ und auf dem Knopf „13 $ kassieren“

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der Pizza 1 Tomate, 2 Käse und 1 Speck liegen
- **THEN** zeigt das Feld beim Belag: 1 Tomate fehlt, 1 Käse zu viel, 1 Speck falsch

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Kross“ wünscht und die Pizza klassisch gebacken ist
- **THEN** steht beim Backen „Klassisch statt Kross“

#### Scenario: Kassiert
- **WHEN** der Spieler „13 $ kassieren“ antippt
- **THEN** steigt das Konto um 13 $, der Kunde geht mit dem Karton, und sein Bestellzettel verschwindet

#### Scenario: Mehrere Pizzen
- **WHEN** zwei Pizzen bereitstehen und der Spieler die erste abkassiert
- **THEN** zeigt das Feld die zweite

### Requirement: Geduld der Kunden
Die Zufriedenheit eines Kunden SHALL ab seiner Ankunft gleichmäßig sinken, bis er bezahlt hat, und nach 180 Sekunden leer sein. Er SHALL zuerst zufrieden, nach 90 Sekunden ungeduldig und nach 135 Sekunden verärgert sein.

#### Scenario: Gesicht wechselt
- **WHEN** ein Kunde 90 Sekunden da ist
- **THEN** schaut er am Tresen und auf seinem Bestellzettel nicht mehr zufrieden, sondern ungeduldig

#### Scenario: Annehmen hält die Zeit nicht an
- **WHEN** ein Kunde nach 60 Sekunden seine Bestellung aufgibt und seine Pizza 80 Sekunden später bereitsteht
- **THEN** ist er verärgert

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 60 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** sind die Kunden so zufrieden wie vorher
