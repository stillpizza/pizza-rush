## MODIFIED Requirements

### Requirement: Kunden stellen sich an
Zu Beginn SHALL ein Kunde am Tresen stehen und nach 10 Sekunden der nächste kommen. Danach SHALL im Mittel alle 22 Sekunden einer kommen, mit jeder verkauften Pizza 0,15 Sekunden schneller, bis es nach 20 Pizzen 19 Sekunden sind. Jeder Abstand SHALL zufällig bis zu 4 Sekunden kürzer oder länger sein. Neue Kunden SHALL sich links anstellen, höchstens vier zugleich. Am Arbeitstag gelten Zahl und Abstände des Tages.

#### Scenario: Die ersten Kunden
- **WHEN** seit Beginn des endlosen Spiels 11 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links zwei Kunden

#### Scenario: Anfangstempo
- **WHEN** noch keine Pizza verkauft ist und gerade der zweite Kunde gekommen ist
- **THEN** kommt der dritte 18 bis 26 Sekunden später

#### Scenario: Das Tempo steigt
- **WHEN** 10 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 16,5 bis 24,5 Sekunden

#### Scenario: Höchstes Tempo
- **WHEN** 20 oder 40 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 15 bis 23 Sekunden

#### Scenario: Neues Spiel
- **WHEN** nach einem endlosen Spiel mit 20 verkauften Pizzen ein neues beginnt
- **THEN** kommen die Kunden wieder im Anfangstempo

#### Scenario: Volle Schlange
- **WHEN** links vier Kunden stehen und der nächste kommen würde
- **THEN** kommt keiner dazu

#### Scenario: Niemand geht
- **WHEN** ein Kunde 5 Minuten gewartet hat
- **THEN** steht er immer noch da
