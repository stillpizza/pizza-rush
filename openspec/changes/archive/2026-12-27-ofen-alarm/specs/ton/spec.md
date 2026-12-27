# ton Specification Delta

## MODIFIED Requirements

### Requirement: Ofenglocke läutet auf jeder Station
Erreicht eine Pizza die gewünschte Backstufe, SHALL auf jeder Station und beim Schneiden einmal eine Glocke läuten. Beginnt ihr Alarm, SHALL die Glocke einmal doppelt läuten. Jeder Ofenplatz SHALL eine eigene Tonhöhe haben.

#### Scenario: Gewünschte Backstufe erreicht
- **WHEN** der Kunde „Klassisch“ wünscht, seine Pizza 12 Sekunden im Ofen liegt und der Spieler am Tresen ist
- **THEN** läutet die Glocke einmal

#### Scenario: Zu lange gebacken
- **WHEN** der Kunde „Klassisch“ wünscht, seine Pizza 18 Sekunden im Ofen liegt und der Spieler am Tresen ist
- **THEN** läutet die Glocke einmal doppelt und danach nicht mehr

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Klassisch“ wünscht und seine Pizza zart wird
- **THEN** läutet die Glocke nicht

#### Scenario: Verbrannt
- **WHEN** eine Pizza 24 Sekunden im Ofen liegt
- **THEN** ist einmal zu hören, dass sie verbrennt
