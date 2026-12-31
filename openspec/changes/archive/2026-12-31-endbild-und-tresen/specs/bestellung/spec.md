# Spec Delta

## MODIFIED Requirements

### Requirement: Bestellung gehört zur Pizza
Die Pizza auf der Arbeitsfläche SHALL zur ältesten Bestellung gehören, die gerade keine Pizza im Ofen, an der Station Anrichten oder zum Abholen bereit hat. Sobald Sauce darauf ist, SHALL sie bei dieser Bestellung bleiben. Kommt sie in den Ofen, ist die nächste an der Reihe.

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

### Requirement: Zettel beim Fertigmachen
An der Station Anrichten SHALL der Zettel, dessen Pizza dort liegt, breiter sein und nur die bestellten Stücke und Extras zeigen. Was erledigt ist, SHALL grün sein. Alle anderen Zettel SHALL schmal bleiben.

#### Scenario: Stücke und Extra
- **WHEN** 6 Stücke und Basilikum bestellt sind, die Pizza fertig geschnitten ist und das Basilikum noch fehlt
- **THEN** steht auf dem Zettel „6 Stück“ in Grün und ein Basilikumblatt noch nicht in Grün

#### Scenario: Kein Extra bestellt
- **WHEN** der Kunde kein Extra wünscht
- **THEN** zeigt der Zettel nur die Stücke

#### Scenario: Falsches Extra
- **WHEN** Basilikum bestellt ist und eine ganze Portion Rucola auf der Pizza liegt
- **THEN** erscheint der Rucola zusätzlich auf dem Zettel und ist als Fehler erkennbar

#### Scenario: Keine Pizza da
- **WHEN** an der Station Anrichten keine Pizza liegt
- **THEN** sind alle Zettel gleich breit

#### Scenario: Zwei Extras
- **WHEN** Rucola und Knoblauchöl bestellt sind und nur der Rucola ganz auf der Pizza ist
- **THEN** ist der Rucola auf dem Zettel grün und das Knoblauchöl noch nicht

#### Scenario: Nur angefangen
- **WHEN** Basilikum bestellt ist und erst die halbe Portion Basilikum und die halbe Portion Rucola auf der Pizza liegen
- **THEN** ist das Basilikum auf dem Zettel noch nicht grün, und der Rucola erscheint dort nicht
