## MODIFIED Requirements

### Requirement: Pizza herausholen
Tippt der Spieler im Ofen eine zarte, klassische oder krosse Pizza oder ihren Tacho einmal an, SHALL sie den Ofen verlassen und an der Station Fertig bereitliegen. Eine rohe SHALL liegen bleiben, eine zu früh angetippte nur beim ersten Mal (siehe `hinweise`). Eine verbrannte SHALL weggeworfen werden, und ihre Bestellung SHALL wieder zubereitet werden müssen.

#### Scenario: Genau richtig
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza nach 13 Sekunden antippt
- **THEN** ist der Platz im Ofen frei, kurz erscheint „Genau richtig!“, und die Pizza liegt an der Station Fertig bereit

#### Scenario: Zu früh oder zu spät
- **WHEN** der Kunde „Klassisch“ wünscht, der Spieler die Hinweise dazu schon kennt und er seine zarte oder krosse Pizza antippt
- **THEN** liegt sie an der Station Fertig bereit, und kurz erscheint „Etwas früh“ oder „Etwas spät“

#### Scenario: Noch roh
- **WHEN** der Spieler eine rohe Pizza antippt
- **THEN** erscheint kurz „Noch roh“, und sie backt weiter

#### Scenario: Verbrannt
- **WHEN** die Zettel 1 und 2 hängen, Pizza 1 verbrannt ist und der Spieler sie antippt
- **THEN** verschwindet sie, ihr Platz ist frei, und beim Zubereiten ist wieder Bestellung 1 an der Reihe

#### Scenario: Nummer bleibt
- **WHEN** der Spieler Pizza 2 vor Pizza 1 herausholt
- **THEN** liegt an der Station Fertig die Pizza zu Bestellung 2 bereit
