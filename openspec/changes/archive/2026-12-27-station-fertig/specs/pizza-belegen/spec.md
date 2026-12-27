# Spec Delta

## MODIFIED Requirements

### Requirement: Spiel starten
Das Spiel SHALL vom Startbildschirm aus per Tippen oder Leertaste beginnen. Der Startbildschirm SHALL die Versionsnummer zeigen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** der Spieler auf dem Startbildschirm tippt oder die Leertaste drückt
- **THEN** ist der Tresen mit dem ersten Kunden zu sehen, oben hängt noch kein Bestellzettel, und unten stehen die vier Stationen

#### Scenario: Versionsnummer
- **WHEN** der Startbildschirm zu sehen ist
- **THEN** steht unten „Version“ mit einer Nummer und dahinter in Klammern der kurze Commit, aus dem das Spiel gebaut wurde
