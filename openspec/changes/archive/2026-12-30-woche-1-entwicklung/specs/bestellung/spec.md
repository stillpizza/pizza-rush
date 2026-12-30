## MODIFIED Requirements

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

### Requirement: Kunde wünscht bis zu zwei Extras
Zu einer Bestellung SHALL keines, eines oder zwei verschiedene von sieben Extras gehören: Basilikum, Rucola, Parmesan, Chiliflocken, Oregano, Chiliöl und Knoblauchöl. Etwa 3 von 10 Kunden SHALL keines wünschen, 4 eines und 3 zwei. Am Arbeitstag SHALL es nur Extras sein, die es dort schon gibt.

#### Scenario: Viele Extras
- **WHEN** im endlosen Spiel 100 Kunden bestellt haben
- **THEN** wünschten etwa 30 kein Extra, etwa 40 eines und etwa 30 zwei verschiedene, und jedes der sieben kam vor
