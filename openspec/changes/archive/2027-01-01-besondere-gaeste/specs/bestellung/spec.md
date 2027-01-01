## MODIFIED Requirements

### Requirement: Bestellung gehört zur Pizza
Die Pizza auf der Arbeitsfläche SHALL zur ältesten Bestellung gehören, die gerade keine Pizza im Ofen, an der Station Anrichten oder zum Abholen bereit hat. Bestellungen eiliger Kunden SHALL dabei vor allen anderen kommen. Sobald Sauce darauf ist, SHALL sie bei dieser Bestellung bleiben. Kommt sie in den Ofen, ist die nächste an der Reihe.

#### Scenario: Ab in den Ofen
- **WHEN** die Zettel 1 und 2 hängen und der Spieler die belegte Pizza in den Ofen bringt
- **THEN** trägt sie dort die Nummer 1, und beim Zubereiten zeigt jetzt Zettel 2 seine Zutaten

#### Scenario: Mehrere Pizzen im Ofen
- **WHEN** drei Pizzen im Ofen liegen und der Spieler die zweite zuerst herausholt
- **THEN** wird sie mit ihrer eigenen Bestellung verglichen, und die Wünsche an den beiden anderen bleiben

#### Scenario: Ofen voll
- **WHEN** der Ofen voll ist und der Spieler eine vierte Pizza hineinbringen will
- **THEN** bleibt ihre Bestellung an der Reihe

#### Scenario: Auf Vorrat vorbereitet
- **WHEN** keine Bestellung an der Reihe ist und der Spieler einen Boden mit Sauce fertig macht
- **THEN** steht dort „Erst eine Bestellung annehmen“, und nach dem Annehmen gehört der Boden zu dieser Bestellung

#### Scenario: Ältere Bestellung wird wieder offen
- **WHEN** der Spieler die Pizza zu Bestellung 2 belegt und die verbrannte Pizza zu Bestellung 1 aus dem Ofen wegwirft
- **THEN** gehört die Pizza auf der Arbeitsfläche weiter zu Bestellung 2, und danach ist Bestellung 1 an der Reihe

#### Scenario: Jemand hat es eilig
- **WHEN** die Zettel 1 und 2 hängen, 2 von einem eiligen Kunden ist und noch kein Boden mit Sauce bereitliegt
- **THEN** gehört die nächste Pizza zu Bestellung 2, und die Zettel bleiben in ihrer Reihenfolge hängen

#### Scenario: Schon angefangen
- **WHEN** die Pizza zu Bestellung 1 belegt wird und der Spieler die Bestellung eines eiligen Kunden annimmt
- **THEN** gehört die Pizza weiter zu Bestellung 1, und danach ist der eilige Kunde an der Reihe

### Requirement: Bestellzettel hängen oben
Jede angenommene Bestellung SHALL auf jeder Station als Zettel oben im Bild hängen, bis sie abkassiert ist, die älteste links. Ein Zettel SHALL Nummer, Gesicht und Zeitbalken des Kunden zeigen, bei einem besonderen Gast dazu sein Abzeichen. Nummern SHALL je Spiel bei 1 beginnen und fortlaufen. Zettel, die gleichzeitig hängen, SHALL verschiedene Farben haben.

#### Scenario: Nummern laufen weiter
- **WHEN** die Zettel 1, 2 und 3 hängen, der Spieler Bestellung 1 abkassiert und eine neue annimmt
- **THEN** hängen von links nach rechts 2, 3 und 4

#### Scenario: Ältere Bestellung bleibt lange
- **WHEN** Zettel 1 noch hängt und der Spieler nach und nach fünf weitere Bestellungen annimmt und davon zwei abkassiert
- **THEN** haben alle vier Zettel verschiedene Farben

#### Scenario: Stimmung
- **WHEN** ein Kunde ungeduldig wird
- **THEN** wechselt das Gesicht auf seinem Zettel, und der Zeitbalken ist halb leer

#### Scenario: Eiliger Kunde
- **WHEN** der Spieler die Bestellung eines eiligen Kunden annimmt
- **THEN** zeigen sein Zettel und die Einzelheiten dazu die Stoppuhr
