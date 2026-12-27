# Spec Delta

## ADDED Requirements

### Requirement: Bestellzettel hängen oben
Jede angenommene Bestellung SHALL auf jeder Station als Zettel oben im Bild hängen, bis sie abkassiert ist, die älteste links. Ein Zettel SHALL Nummer, Gesicht und Zeitbalken des Kunden zeigen. Nummern SHALL je Spiel bei 1 beginnen und fortlaufen. Zettel, die gleichzeitig hängen, SHALL verschiedene Farben haben.

#### Scenario: Nummern laufen weiter
- **WHEN** die Zettel 1, 2 und 3 hängen, der Spieler Bestellung 1 abkassiert und eine neue annimmt
- **THEN** hängen von links nach rechts 2, 3 und 4

#### Scenario: Ältere Bestellung bleibt lange
- **WHEN** Zettel 1 noch hängt und der Spieler nach und nach fünf weitere Bestellungen annimmt und davon zwei abkassiert
- **THEN** haben alle vier Zettel verschiedene Farben

#### Scenario: Stimmung
- **WHEN** ein Kunde ungeduldig wird
- **THEN** wechselt das Gesicht auf seinem Zettel, und der Zeitbalken ist halb leer

### Requirement: Details auf dem Zettel
Tippt der Spieler einen Zettel an, SHALL das Spiel Zutaten, Mengen, gewünschte Backstufe, Zufriedenheit und die Station dieser Bestellung zeigen. Das Spiel läuft dabei weiter. Die nächste Berührung SHALL die Details schließen.

#### Scenario: Öffnen und schließen
- **WHEN** der Spieler beim Ofen Zettel 2 antippt und danach irgendwo in die Mitte tippt
- **THEN** erscheinen die Details zu Bestellung 2 und verschwinden wieder, und keine Pizza hat den Ofen verlassen

#### Scenario: Gleich weiter
- **WHEN** Details offen sind und der Spieler einen Knopf unten berührt
- **THEN** sind sie geschlossen, und die gewählte Station ist zu sehen

#### Scenario: Wischen ist kein Antippen
- **WHEN** der Spieler beim Zubereiten auf einem Zettel ansetzt und durch eine Tomate wischt
- **THEN** ist die Tomate getroffen, und es öffnen sich keine Details

## MODIFIED Requirements

### Requirement: Kunde bestellt
Jeder Kunde SHALL eine eigene Bestellung mitbringen. Sie SHALL zufällig zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: zart, klassisch oder kross.

#### Scenario: Erste Bestellung
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Feld „Bestellen“ am Tresen Zutaten, Mengen und die gewünschte Backstufe des ersten Kunden

#### Scenario: Viele Bestellungen
- **WHEN** 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor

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
- **WHEN** die Pizza überladen wird
- **THEN** bleibt dieselbe Bestellung an der Reihe, und ihre Zahlen beginnen wieder bei 0

#### Scenario: Andere Station
- **WHEN** drei Zettel hängen und der Spieler vom Zubereiten zum Ofen wechselt
- **THEN** sind alle drei Zettel gleich breit und ohne Zutaten

### Requirement: Bestellung gehört zur Pizza
Die Pizza auf der Arbeitsfläche SHALL zur ältesten Bestellung gehören, die gerade keine Pizza im Ofen oder zum Abholen bereit hat. Kommt sie in den Ofen, SHALL sie bei dieser Bestellung bleiben, und die nächste ist an der Reihe.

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

## REMOVED Requirements

### Requirement: Ergebnis zeigen
**Reason**: Das Ergebnis steht jetzt am Tresen auf der Rechnung, solange der Kunde da ist, statt 2 Sekunden lang im Bild.
**Migration**: Siehe „Abkassieren“ in `tresen`.
