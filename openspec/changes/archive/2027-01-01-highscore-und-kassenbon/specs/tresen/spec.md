## MODIFIED Requirements

### Requirement: Kunden stellen sich an
Zu Beginn SHALL ein Kunde am Tresen stehen und nach 10 Sekunden der nächste kommen. Danach SHALL im endlosen Spiel im Mittel alle 22 Sekunden einer kommen, mit jeder verkauften Pizza schneller: bis zur 10. um je 0,2 Sekunden, bis zur 40. um je 0,3 und danach um je 0,05, aber nie schneller als alle 5 Sekunden. Jeder Abstand SHALL zufällig bis zu 4 Sekunden kürzer oder länger sein. Neue Kunden SHALL sich links anstellen, höchstens vier zugleich. Am Arbeitstag gelten Zahl und Abstände des Tages.

#### Scenario: Die ersten Kunden
- **WHEN** seit Beginn des endlosen Spiels 11 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links zwei Kunden

#### Scenario: Anfangstempo
- **WHEN** noch keine Pizza verkauft ist und gerade der zweite Kunde gekommen ist
- **THEN** kommt der dritte 18 bis 26 Sekunden später

#### Scenario: Sanfter Anfang
- **WHEN** 10 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 16 bis 24 Sekunden

#### Scenario: Das Tempo steigt
- **WHEN** 20 und später 40 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden erst 13 bis 21 und dann 7 bis 15 Sekunden

#### Scenario: Kaum noch zu schaffen
- **WHEN** 60 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 6 bis 14 Sekunden

#### Scenario: Höchstes Tempo
- **WHEN** 200 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 1 bis 9 Sekunden

#### Scenario: Neues Spiel
- **WHEN** nach einem endlosen Spiel mit 20 verkauften Pizzen ein neues beginnt
- **THEN** kommen die Kunden wieder im Anfangstempo

#### Scenario: Volle Schlange
- **WHEN** links vier Kunden stehen und der nächste kommen würde
- **THEN** kommt keiner dazu

#### Scenario: Niemand geht
- **WHEN** ein Kunde 5 Minuten gewartet hat
- **THEN** steht er immer noch da

## ADDED Requirements

### Requirement: Verpasste Kunden im endlosen Spiel
Stehen links schon vier Kunden, wenn im endlosen Spiel der nächste kommt, SHALL dieser weitergehen und verpasst sein. Ab dem ersten SHALL am Tresen stehen, wie viele von 10 schon verpasst sind. Am Arbeitstag SHALL diese Anzeige fehlen.

#### Scenario: Noch keiner verpasst
- **WHEN** ein endloses Spiel beginnt
- **THEN** ist am Tresen keine Anzeige für verpasste Kunden zu sehen

#### Scenario: Drei verpasst
- **WHEN** im endlosen Spiel drei Kunden an der vollen Schlange vorbeigegangen sind
- **THEN** steht am Tresen „Verpasst 3/10“
