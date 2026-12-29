## MODIFIED Requirements

### Requirement: Kunden stellen sich an
Zu Spielbeginn SHALL ein Kunde am Tresen stehen und nach 10 Sekunden der nächste kommen. Danach SHALL im Mittel alle 24 Sekunden einer kommen, mit jeder verkauften Pizza 0,5 Sekunden schneller, bis es nach 24 Pizzen 12 Sekunden sind. Jeder Abstand SHALL zufällig bis zu einem Sechstel kürzer oder länger sein. Neue Kunden SHALL sich links anstellen, höchstens vier zugleich.

#### Scenario: Die ersten Kunden
- **WHEN** seit Spielbeginn 11 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links zwei Kunden

#### Scenario: Ruhiger Anfang
- **WHEN** noch keine Pizza verkauft ist und gerade der zweite Kunde gekommen ist
- **THEN** kommt der dritte 20 bis 28 Sekunden später

#### Scenario: Das Tempo steigt
- **WHEN** 12 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 15 bis 21 Sekunden

#### Scenario: Höchstes Tempo
- **WHEN** 24 oder 40 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 10 bis 14 Sekunden

#### Scenario: Neues Spiel
- **WHEN** nach einem Spiel mit 24 verkauften Pizzen ein neues beginnt
- **THEN** kommen die Kunden wieder so ruhig wie am Anfang

#### Scenario: Volle Schlange
- **WHEN** links vier Kunden stehen und der nächste kommen würde
- **THEN** kommt keiner dazu

#### Scenario: Niemand geht
- **WHEN** ein Kunde 5 Minuten gewartet hat
- **THEN** steht er immer noch da
