# pizza-backen Specification Delta

## ADDED Requirements

### Requirement: Alarm vor dem Verbrennen
Backt eine Pizza länger als gewünscht, SHALL der Ofen Alarm geben, spätestens aber 3 Sekunden, bevor sie verbrennt: Sie und ihr Tacho SHALL pulsierend rot leuchten, und Rauch SHALL aufsteigen, der bis zum Verbrennen dichter wird. Der Alarm SHALL enden, sobald sie herausgeholt oder verbrannt ist.

#### Scenario: Zu lange gebacken
- **WHEN** der Kunde „Klassisch“ wünscht und seine Pizza 18 Sekunden gebacken hat
- **THEN** leuchtet sie nicht mehr grün, sondern pulsierend rot, und Rauch steigt auf

#### Scenario: Noch zu retten
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza während des Alarms antippt
- **THEN** erscheint kurz „Etwas spät“, sie liegt an der Station Fertig bereit und lässt sich mit Abzug verkaufen

#### Scenario: Kross
- **WHEN** der Kunde „Kross“ wünscht und seine Pizza 21 Sekunden gebacken hat
- **THEN** beginnt der Alarm, und bis Sekunde 24 zählt sie beim Herausholen noch als „Genau richtig!“

#### Scenario: Zart
- **WHEN** der Kunde „Zart“ wünscht und seine Pizza 12 Sekunden gebacken hat
- **THEN** beginnt der Alarm und dauert bis Sekunde 24

#### Scenario: Verbrannt
- **WHEN** eine Pizza 24 Sekunden gebacken hat
- **THEN** endet ihr Alarm, und sie liegt verbrannt im Ofen

## MODIFIED Requirements

### Requirement: Tacho an jeder Pizza
An jeder Pizza im Ofen SHALL ein Tacho stehen: die Nummer der Bestellung und darum ein Ring für die fünf Backstufen. Die gewünschte Stufe SHALL darauf grün markiert sein, und ein Zeiger SHALL zeigen, wie weit die Pizza ist.

#### Scenario: Pizza kommt in den Ofen
- **WHEN** die Pizza zu Bestellung 3 in den Ofen kommt
- **THEN** steht an ihr die 3, der Zeiger steht am Anfang des Rings, und die gewünschte Stufe ist grün

#### Scenario: Zeiger wandert
- **WHEN** eine Pizza 15 Sekunden gebacken hat
- **THEN** steht der Zeiger in der Mitte der dritten Stufe, und nach 30 Sekunden bleibt er am Ende stehen

#### Scenario: Wunsch erreicht
- **WHEN** eine Pizza die gewünschte Stufe erreicht
- **THEN** leuchten sie und ihr Tacho grün, bis der Alarm beginnt
