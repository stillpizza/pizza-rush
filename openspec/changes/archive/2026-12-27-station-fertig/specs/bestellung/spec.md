# Spec Delta

## ADDED Requirements

### Requirement: Zettel beim Fertigmachen
An der Station Fertig SHALL der Zettel, dessen Pizza dort liegt, breiter sein und nur die bestellten Stücke und das bestellte Extra zeigen. Was erledigt ist, SHALL grün sein. Alle anderen Zettel SHALL schmal bleiben.

#### Scenario: Stücke und Extra
- **WHEN** 6 Stücke und Basilikum bestellt sind, die Pizza fertig geschnitten ist und das Basilikum noch fehlt
- **THEN** steht auf dem Zettel „6 Stück“ in Grün und ein Basilikumblatt noch nicht in Grün

#### Scenario: Kein Extra bestellt
- **WHEN** der Kunde kein Extra wünscht
- **THEN** zeigt der Zettel nur die Stücke

#### Scenario: Falsches Extra
- **WHEN** Basilikum bestellt ist und Rucola auf der Pizza liegt
- **THEN** erscheint der Rucola zusätzlich auf dem Zettel und ist als Fehler erkennbar

#### Scenario: Keine Pizza da
- **WHEN** an der Station Fertig keine Pizza liegt
- **THEN** sind alle Zettel gleich breit

## MODIFIED Requirements

### Requirement: Kunde bestellt
Jeder Kunde SHALL eine eigene Bestellung mitbringen. Sie SHALL zufällig zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: zart, klassisch oder kross. Dazu SHALL er 4, 6 oder 8 Stücke wünschen und in etwa 7 von 10 Fällen genau ein Extra: Basilikum, Rucola oder Parmesan.

#### Scenario: Erste Bestellung
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Feld „Bestellen“ am Tresen Zutaten, Mengen, Backstufe, Stücke und das Extra des ersten Kunden, falls er eines wünscht

#### Scenario: Viele Bestellungen
- **WHEN** 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor
- **AND** jede hatte 4, 6 oder 8 Stücke, und etwa 70 hatten genau ein Extra, die übrigen keines

### Requirement: Bestellung gehört zur Pizza
Die Pizza auf der Arbeitsfläche SHALL zur ältesten Bestellung gehören, die gerade keine Pizza im Ofen, an der Station Fertig oder zum Abholen bereit hat. Kommt sie in den Ofen, SHALL sie bei dieser Bestellung bleiben, und die nächste ist an der Reihe.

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

### Requirement: Details auf dem Zettel
Tippt der Spieler einen Zettel an, SHALL das Spiel Zutaten, Mengen, gewünschte Backstufe, Stücke, Extra, Zufriedenheit und die Station dieser Bestellung zeigen. Das Spiel läuft dabei weiter. Die nächste Berührung SHALL die Details schließen.

#### Scenario: Öffnen und schließen
- **WHEN** der Spieler beim Ofen Zettel 2 antippt und danach irgendwo in die Mitte tippt
- **THEN** erscheinen die Details zu Bestellung 2 und verschwinden wieder, und keine Pizza hat den Ofen verlassen

#### Scenario: Gleich weiter
- **WHEN** Details offen sind und der Spieler einen Knopf unten berührt
- **THEN** sind sie geschlossen, und die gewählte Station ist zu sehen

#### Scenario: Wischen ist kein Antippen
- **WHEN** der Spieler beim Schneiden auf einem Zettel ansetzt und durch eine Tomate wischt
- **THEN** ist die Tomate getroffen, und es öffnen sich keine Details
