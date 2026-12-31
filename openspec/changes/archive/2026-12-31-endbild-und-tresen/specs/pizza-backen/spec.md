# Spec Delta

## MODIFIED Requirements

### Requirement: Pizza herausholen
Tippt der Spieler im Ofen eine zarte, klassische oder krosse Pizza oder ihren Tacho einmal an, SHALL sie den Ofen verlassen und an der Station Anrichten bereitliegen. Eine rohe SHALL liegen bleiben, eine zu früh angetippte nur beim ersten Mal (siehe `hinweise`). Eine verbrannte SHALL weggeworfen werden, und ihre Bestellung SHALL wieder zubereitet werden müssen.

#### Scenario: Genau richtig
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza nach 13 Sekunden antippt
- **THEN** ist der Platz im Ofen frei, kurz erscheint „Genau richtig!“, und die Pizza liegt an der Station Anrichten bereit

#### Scenario: Zu früh oder zu spät
- **WHEN** der Kunde „Klassisch“ wünscht, der Spieler die Hinweise dazu schon kennt und er seine zarte oder krosse Pizza antippt
- **THEN** liegt sie an der Station Anrichten bereit, und kurz erscheint „Etwas früh“ oder „Etwas spät“

#### Scenario: Noch roh
- **WHEN** der Spieler eine rohe Pizza antippt
- **THEN** erscheint kurz „Noch roh“, und sie backt weiter

#### Scenario: Verbrannt
- **WHEN** die Zettel 1 und 2 hängen, Pizza 1 verbrannt ist und der Spieler sie antippt
- **THEN** verschwindet sie, ihr Platz ist frei, und beim Zubereiten ist wieder Bestellung 1 an der Reihe

#### Scenario: Nummer bleibt
- **WHEN** der Spieler Pizza 2 vor Pizza 1 herausholt
- **THEN** liegt an der Station Anrichten die Pizza zu Bestellung 2 bereit

### Requirement: Alarm vor dem Verbrennen
Backt eine Pizza länger als gewünscht, SHALL der Ofen Alarm geben, spätestens aber 3 Sekunden, bevor sie verbrennt: Sie und ihr Tacho SHALL pulsierend rot leuchten, und Rauch SHALL aufsteigen, der bis zum Verbrennen dichter wird. Der Alarm SHALL enden, sobald sie herausgeholt oder verbrannt ist.

#### Scenario: Zu lange gebacken
- **WHEN** der Kunde „Klassisch“ wünscht und seine Pizza 18 Sekunden gebacken hat
- **THEN** leuchtet sie nicht mehr grün, sondern pulsierend rot, und Rauch steigt auf

#### Scenario: Noch zu retten
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza während des Alarms antippt
- **THEN** erscheint kurz „Etwas spät“, sie liegt an der Station Anrichten bereit und lässt sich mit Abzug verkaufen

#### Scenario: Kross
- **WHEN** der Kunde „Kross“ wünscht und seine Pizza 21 Sekunden gebacken hat
- **THEN** beginnt der Alarm, und bis Sekunde 24 zählt sie beim Herausholen noch als „Genau richtig!“

#### Scenario: Zart
- **WHEN** der Kunde „Zart“ wünscht und seine Pizza 12 Sekunden gebacken hat
- **THEN** beginnt der Alarm und dauert bis Sekunde 24

#### Scenario: Verbrannt
- **WHEN** eine Pizza 24 Sekunden gebacken hat
- **THEN** endet ihr Alarm, und sie liegt verbrannt im Ofen
