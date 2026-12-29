## MODIFIED Requirements

### Requirement: Konto anzeigen
Der Spieler SHALL ein Konto in ganzen Dollar haben, das mit 20 $ beginnt. Es SHALL am Tresen auf einem Tablet zwischen den bestellenden und den abholenden Kunden stehen und nur dort zu sehen sein.

#### Scenario: Spielbeginn
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Konto 20 $

#### Scenario: Änderung
- **WHEN** das Konto 15 $ zeigt und der Spieler 11 $ kassiert
- **THEN** zeigt es sofort 26 $, und darüber ist kurz „+11 $“ zu sehen

#### Scenario: Andere Stationen
- **WHEN** das Konto 20 $ zeigt, der Spieler beim Zubereiten einen Boden für 2 $ ablegt und zum Tresen zurückkehrt
- **THEN** war das Konto beim Zubereiten nicht zu sehen, und am Tresen zeigt es 18 $

#### Scenario: Voller Tresen
- **WHEN** acht Kunden am Tresen stehen und ein Karton bereitsteht
- **THEN** verdeckt das Tablet weder ein Gesicht noch eine Bestellnummer noch den Karton
