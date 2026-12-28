# Spec Delta

## MODIFIED Requirements

### Requirement: Kunde bestellt
Jeder Kunde SHALL eine eigene Bestellung mitbringen. Sie SHALL zufällig zwei oder drei der zwölf Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: zart, klassisch oder kross. In etwa 8 von 10 Fällen SHALL genau eine der beiden Käsesorten dabei sein, geriebener Käse oder Mozzarella, beide etwa gleich oft. Dazu SHALL er 4, 6 oder 8 Stücke wünschen.

#### Scenario: Erste Bestellung
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Feld „Bestellen“ am Tresen Zutaten, Mengen, Backstufe, Stücke und die Extras des ersten Kunden, falls er welche wünscht

#### Scenario: Viele Bestellungen
- **WHEN** 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor
- **AND** jede hatte 4, 6 oder 8 Stücke
- **AND** etwa 80 enthielten Käse oder Mozzarella, keine beides, und jede der zwölf Zutaten kam vor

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

### Requirement: Zettel beim Fertigmachen
An der Station Fertig SHALL der Zettel, dessen Pizza dort liegt, breiter sein und nur die bestellten Stücke und Extras zeigen. Was erledigt ist, SHALL grün sein. Alle anderen Zettel SHALL schmal bleiben.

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
- **WHEN** an der Station Fertig keine Pizza liegt
- **THEN** sind alle Zettel gleich breit

#### Scenario: Zwei Extras
- **WHEN** Rucola und Knoblauchöl bestellt sind und nur der Rucola ganz auf der Pizza ist
- **THEN** ist der Rucola auf dem Zettel grün und das Knoblauchöl noch nicht

#### Scenario: Nur angefangen
- **WHEN** Basilikum bestellt ist und erst die halbe Portion Basilikum und die halbe Portion Rucola auf der Pizza liegen
- **THEN** ist das Basilikum auf dem Zettel noch nicht grün, und der Rucola erscheint dort nicht

## ADDED Requirements

### Requirement: Kunde wünscht bis zu zwei Extras
Zu einer Bestellung SHALL keines, eines oder zwei verschiedene von sieben Extras gehören: Basilikum, Rucola, Parmesan, Chiliflocken, Oregano, Chiliöl und Knoblauchöl. Etwa 3 von 10 Kunden SHALL keines wünschen, 4 eines und 3 zwei.

#### Scenario: Viele Extras
- **WHEN** 100 Kunden bestellt haben
- **THEN** wünschten etwa 30 kein Extra, etwa 40 eines und etwa 30 zwei verschiedene, und jedes der sieben kam vor
