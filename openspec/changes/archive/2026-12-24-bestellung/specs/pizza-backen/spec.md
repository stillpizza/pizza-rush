# Spec Delta

## MODIFIED Requirements

### Requirement: Pfeil an fertigen Pizzen
Solange eine Pizza im Ofen genau die Backstufe hat, die ihr Kunde wünscht, SHALL an ihr ein blinkender Pfeil nach rechts zeigen.

#### Scenario: Pizza wird fertig
- **WHEN** der Kunde „Fertig“ wünscht und seine Pizza 8 Sekunden gebacken hat
- **THEN** blinkt an ihr ein Pfeil nach rechts, zusätzlich zum Symbol für die Backstufe, und verschwindet, wenn sie nach 12 Sekunden gut gebräunt ist

#### Scenario: Noch nicht fertig oder verkohlt
- **WHEN** eine Pizza roh oder verkohlt ist, oder der Kunde „Gut gebräunt“ wünscht und sie erst fertig ist
- **THEN** ist an ihr kein Pfeil zu sehen

#### Scenario: Halbfertig gewünscht
- **WHEN** der Kunde „Halbfertig“ wünscht und seine Pizza 4 Sekunden gebacken hat
- **THEN** blinkt der Pfeil, bis sie nach 8 Sekunden fertig ist
