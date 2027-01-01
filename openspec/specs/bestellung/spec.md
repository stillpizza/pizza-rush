# bestellung Specification

## Purpose

Beschreibt, was Kunden bestellen, zu welcher Pizza eine Bestellung gehört und wie das Spiel zeigt, ob die Pizza dazu passt.

## Requirements

### Requirement: Kunde bestellt
Jeder Kunde SHALL eine eigene Bestellung mitbringen. Sie SHALL zufällig zwei oder drei der zwölf Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: zart, klassisch oder kross. In etwa 8 von 10 Fällen SHALL genau eine der beiden Käsesorten dabei sein, geriebener Käse oder Mozzarella, beide etwa gleich oft. Dazu SHALL er 4, 6 oder 8 Stücke wünschen. Am Arbeitstag gilt, was es dort schon gibt.

#### Scenario: Erste Bestellung
- **WHEN** das endlose Spiel beginnt
- **THEN** zeigt das Feld „Bestellen“ am Tresen Zutaten, Mengen, Backstufe, Stücke und die Extras des ersten Kunden, falls er welche wünscht

#### Scenario: Viele Bestellungen
- **WHEN** im endlosen Spiel 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor
- **AND** jede hatte 4, 6 oder 8 Stücke
- **AND** etwa 80 enthielten Käse oder Mozzarella, keine beides, und jede der zwölf Zutaten kam vor

### Requirement: Bestellzettel zählt mit
Beim Zubereiten SHALL der Zettel, dessen Pizza gerade dran ist, breiter sein und zu jeder bestellten Zutat zeigen, wie viele davon auf der Pizza liegen und wie viele bestellt sind. Alle anderen Zettel SHALL keine Zutaten zeigen, auf den anderen Stationen auch dieser nicht.

#### Scenario: Bestellte Zutat
- **WHEN** 2 Tomaten bestellt sind und eine landet
- **THEN** steht bei der Tomate „1/2“, und nach der zweiten ist sie als erledigt erkennbar

#### Scenario: Zu viel
- **WHEN** 1 Käse bestellt ist und ein zweiter landet
- **THEN** steht beim Käse „2/1“, und er ist als Fehler erkennbar

#### Scenario: Falsche Zutat
- **WHEN** kein Speck bestellt ist und einer landet
- **THEN** erscheint der Speck zusätzlich auf dem Zettel und ist als Fehler erkennbar

#### Scenario: Überladen
- **WHEN** auf der Pizza 8 Portionen liegen und der Spieler noch eine auflegen will
- **THEN** ändern sich die Zahlen auf dem Zettel nicht

#### Scenario: Andere Station
- **WHEN** drei Zettel hängen und der Spieler vom Zubereiten zum Ofen wechselt
- **THEN** sind alle drei Zettel gleich breit und ohne Zutaten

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

### Requirement: Details auf dem Zettel
Tippt der Spieler einen Zettel an, SHALL das Spiel Zutaten, Mengen, gewünschte Backstufe, Stücke, Extras, Zufriedenheit und die Station dieser Bestellung zeigen. Das Spiel läuft dabei weiter. Die nächste Berührung SHALL die Details schließen.

#### Scenario: Öffnen und schließen
- **WHEN** der Spieler beim Ofen Zettel 2 antippt und danach irgendwo in die Mitte tippt
- **THEN** erscheinen die Details zu Bestellung 2 und verschwinden wieder, und keine Pizza hat den Ofen verlassen

#### Scenario: Gleich weiter
- **WHEN** Details offen sind und der Spieler einen Knopf unten berührt
- **THEN** sind sie geschlossen, und die gewählte Station ist zu sehen

#### Scenario: Wischen ist kein Antippen
- **WHEN** der Spieler beim Schneiden auf einem Zettel ansetzt und durch eine Tomate wischt
- **THEN** ist die Tomate getroffen, und es öffnen sich keine Details

#### Scenario: Zwei Extras
- **WHEN** Rucola und Knoblauchöl bestellt sind und der Spieler den Zettel antippt
- **THEN** stehen in den Details beide mit Bild und Namen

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

### Requirement: Kunde wünscht bis zu zwei Extras
Zu einer Bestellung SHALL keines, eines oder zwei verschiedene von sieben Extras gehören: Basilikum, Rucola, Parmesan, Chiliflocken, Oregano, Chiliöl und Knoblauchöl. Etwa 3 von 10 Kunden SHALL keines wünschen, 4 eines und 3 zwei. Am Arbeitstag SHALL es nur Extras sein, die es dort schon gibt.

#### Scenario: Viele Extras
- **WHEN** im endlosen Spiel 100 Kunden bestellt haben
- **THEN** wünschten etwa 30 kein Extra, etwa 40 eines und etwa 30 zwei verschiedene, und jedes der sieben kam vor
