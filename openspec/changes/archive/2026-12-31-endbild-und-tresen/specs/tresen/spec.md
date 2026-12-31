# Spec Delta

## ADDED Requirements

### Requirement: Doppeltipp am Tresen zählt einmal
Nach einem Tipp auf „Annehmen“ SHALL ein weiterer Tipp darauf 0,3 Sekunden lang nichts bewirken. Für den Knopf zum Kassieren SHALL dasselbe gelten. Die beiden Knöpfe SHALL sich nicht gegenseitig sperren.

#### Scenario: Annehmen doppelt getippt
- **WHEN** links zwei Kunden stehen und der Spieler „Annehmen“ innerhalb von 0,3 Sekunden zweimal antippt
- **THEN** ist nur die Bestellung des ersten angenommen

#### Scenario: Kassieren doppelt getippt
- **WHEN** zwei Pizzen bereitstehen und der Spieler den Knopf zum Kassieren innerhalb von 0,3 Sekunden zweimal antippt
- **THEN** ist nur die erste bezahlt, und das Feld zeigt die zweite

#### Scenario: Zügig hintereinander
- **WHEN** links zwei Kunden stehen und der Spieler „Annehmen“ zweimal mit 0,35 Sekunden Abstand antippt
- **THEN** sind beide Bestellungen angenommen

#### Scenario: Erst annehmen, dann kassieren
- **WHEN** beide Felder belegt sind und der Spieler innerhalb von 0,3 Sekunden „Annehmen“ und dann den Knopf zum Kassieren antippt
- **THEN** ist die Bestellung angenommen und die Pizza bezahlt
