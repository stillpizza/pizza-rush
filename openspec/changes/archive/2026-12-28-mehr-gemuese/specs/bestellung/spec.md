## MODIFIED Requirements

### Requirement: Kunde bestellt
Jeder Kunde SHALL eine eigene Bestellung mitbringen. Sie SHALL zufällig zwei oder drei der zwölf Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: zart, klassisch oder kross. In etwa 8 von 10 Fällen SHALL genau eine der beiden Käsesorten dabei sein, geriebener Käse oder Mozzarella, beide etwa gleich oft. Dazu SHALL er 4, 6 oder 8 Stücke wünschen und in etwa 7 von 10 Fällen genau ein Extra: Basilikum, Rucola oder Parmesan.

#### Scenario: Erste Bestellung
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Feld „Bestellen“ am Tresen Zutaten, Mengen, Backstufe, Stücke und das Extra des ersten Kunden, falls er eines wünscht

#### Scenario: Viele Bestellungen
- **WHEN** 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor
- **AND** jede hatte 4, 6 oder 8 Stücke, und etwa 70 hatten genau ein Extra, die übrigen keines
- **AND** etwa 80 enthielten Käse oder Mozzarella, keine beides, und jede der zwölf Zutaten kam vor
