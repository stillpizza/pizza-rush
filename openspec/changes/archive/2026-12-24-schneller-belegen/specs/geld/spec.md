# Spec Delta

## MODIFIED Requirements

### Requirement: Konto anzeigen
Der Spieler SHALL ein Konto in ganzen Euro haben, das mit 20 € beginnt und immer oben rechts im Bild steht.

#### Scenario: Spielbeginn
- **WHEN** das Spiel beginnt
- **THEN** zeigt das Konto 20 €

#### Scenario: Änderung
- **WHEN** sich das Konto ändert
- **THEN** zeigt es sofort den neuen Stand, und darunter ist kurz der Betrag zu sehen, zum Beispiel „−1 €“ oder „+13 €“
