# Spec Delta

## MODIFIED Requirements

### Requirement: Hinweis zum zu frühen Herausholen
Will der Spieler zum ersten Mal eine Pizza herausholen, die heller ist als gewünscht und nicht mehr roh, SHALL „Noch zu früh“ erscheinen. Der Hinweis SHALL ihren Tacho mit Stufe und Wunsch zeigen und nennen, dass die falsche Bräunung 2 $ und Trinkgeld kostet und dass die Pizza weiterbacken soll, bis sie grün leuchtet. Nach „OK“ SHALL sie noch im Ofen liegen.

#### Scenario: Zart statt klassisch
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza zum ersten Mal nach 8 Sekunden antippt
- **THEN** erscheint der Hinweis mit „zart statt klassisch“, und nach „OK“ liegt sie noch im Ofen und backt weiter

#### Scenario: Danach genau richtig
- **WHEN** der Spieler sie nach „OK“ bei Sekunde 13 antippt
- **THEN** erscheint „Genau richtig!“, und sie liegt an der Station Anrichten bereit

#### Scenario: Trotzdem herausholen
- **WHEN** der Spieler sie nach „OK“ gleich noch einmal antippt
- **THEN** liegt sie zart an der Station Anrichten bereit

#### Scenario: Noch roh
- **WHEN** der Spieler eine Pizza nach 3 Sekunden antippt
- **THEN** erscheint nur „Noch roh“ und kein Hinweis

#### Scenario: Ohne Wunsch
- **WHEN** der Spieler am Tag 1.3 eine zarte Pizza antippt
- **THEN** liegt sie an der Station Anrichten bereit, und es erscheint kein Hinweis

### Requirement: Hinweis zum zu späten Herausholen
Holt der Spieler zum ersten Mal eine Pizza heraus, die dunkler ist als gewünscht und nicht verbrannt, SHALL „Zu lange gebacken“ erscheinen. Der Hinweis SHALL ihren Tacho mit Stufe und Wunsch zeigen und nennen, dass die falsche Bräunung 2 $ und Trinkgeld kostet und dass die nächste heraus soll, solange sie grün leuchtet. Nach „OK“ SHALL die Pizza an der Station Anrichten bereitliegen.

#### Scenario: Kross statt klassisch
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza zum ersten Mal nach 20 Sekunden antippt
- **THEN** erscheint der Hinweis mit „kross statt klassisch“, und nach „OK“ liegt sie an der Station Anrichten bereit

#### Scenario: Beim zweiten Mal
- **WHEN** der Spieler den Hinweis kennt und wieder eine zu dunkle Pizza antippt
- **THEN** erscheint nur kurz „Etwas spät“

#### Scenario: Alarm bei kross
- **WHEN** der Kunde „Kross“ wünscht und der Spieler seine Pizza nach 22 Sekunden während des Alarms antippt
- **THEN** erscheint „Genau richtig!“ und kein Hinweis
