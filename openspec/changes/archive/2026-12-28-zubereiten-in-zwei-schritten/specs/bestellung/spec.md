# bestellung Specification Delta

## ADDED Requirements

### Requirement: Zutaten auf dem Zettel passen zum Schritt
Beim Schneiden SHALL jede Zutat auf den Zetteln und in ihren Details ganz zu sehen sein, so wie sie fliegt. Überall sonst SHALL sie geschnitten zu sehen sein, so wie sie in der Schale liegt, auch am Tresen.

#### Scenario: Beim Belegen
- **WHEN** 2 Salami bestellt sind und der Spieler die Pizza belegt
- **THEN** zeigt der Zettel eine Salamischeibe, wie sie auch in der Schale liegt

#### Scenario: Beim Schneiden
- **WHEN** der Spieler danach „Mehr Zutaten“ antippt
- **THEN** zeigt derselbe Zettel eine ganze Salami, wie sie auch fliegt

#### Scenario: Am Tresen
- **WHEN** ein Kunde Käse und Paprika bestellen will
- **THEN** zeigt das Feld „Bestellen“ geriebenen Käse und einen Paprikaring

## MODIFIED Requirements

### Requirement: Kunde bestellt
Jeder Kunde SHALL eine eigene Bestellung mitbringen. Sie SHALL zufällig zwei oder drei der acht Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: zart, klassisch oder kross. In etwa 8 von 10 Fällen SHALL Käse dabei sein. Dazu SHALL er 4, 6 oder 8 Stücke wünschen und in etwa 7 von 10 Fällen genau ein Extra: Basilikum, Rucola oder Parmesan.

#### Scenario: Erste Bestellung
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Feld „Bestellen“ am Tresen Zutaten, Mengen, Backstufe, Stücke und das Extra des ersten Kunden, falls er eines wünscht

#### Scenario: Viele Bestellungen
- **WHEN** 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor
- **AND** jede hatte 4, 6 oder 8 Stücke, und etwa 70 hatten genau ein Extra, die übrigen keines
- **AND** etwa 80 enthielten Käse, und jede der acht Zutaten kam vor

### Requirement: Bestellung gehört zur Pizza
Die Pizza auf der Arbeitsfläche SHALL zur ältesten Bestellung gehören, die gerade keine Pizza im Ofen, an der Station Fertig oder zum Abholen bereit hat. Sobald Sauce darauf ist, SHALL sie bei dieser Bestellung bleiben. Kommt sie in den Ofen, ist die nächste an der Reihe.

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

### Requirement: Zettel beim Schneiden
Beim Schneiden SHALL jeder Zettel, dessen Pizza noch nicht im Ofen ist, die Zutaten und Mengen zeigen, die für sie noch fehlen. Reicht der Vorrat dafür, SHALL die Zutat grün sein. Der Vorrat SHALL dabei zuerst für die Pizza auf der Arbeitsfläche zählen, dann für die älteste Bestellung.

#### Scenario: Mehrere Bestellungen
- **WHEN** die Zettel 1 bis 3 hängen, die Pizza zu Bestellung 1 im Ofen liegt und der Spieler schneidet
- **THEN** zeigen die Zettel 2 und 3 ihre Zutaten mit Mengen, und Zettel 1 zeigt nur Nummer, Gesicht und Zeitbalken

#### Scenario: Schon belegt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, davon 1 Tomate und 1 Käse auf der Pizza liegen und der Spieler zum Schneiden wechselt
- **THEN** zeigt der Zettel nur noch eine Tomate

#### Scenario: Vorrat reicht
- **WHEN** die Bestellungen 1 und 2 je 2 Tomaten brauchen und 3 vorrätig sind
- **THEN** ist die Tomate auf Zettel 1 grün und auf Zettel 2 noch nicht, und mit der vierten Tomate wird sie auch dort grün
