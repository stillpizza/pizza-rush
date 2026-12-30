## MODIFIED Requirements

### Requirement: Pizza in den Ofen bringen
Beim Zubereiten SHALL die belegte Pizza in den ersten freien Platz im Ofen kommen, wenn der Spieler „In den Ofen“ antippt, die Pizza innerhalb von 0,4 Sekunden zweimal antippt oder die Leertaste drückt. Der Spieler bleibt dabei an der Station. Nur beim ersten Mal an einem Arbeitstag SHALL vorher ein Hinweis kommen, wenn bestellte Portionen fehlen (siehe `hinweise`).

#### Scenario: Knopf
- **WHEN** eine Bestellung an der Reihe ist, auf der Pizza 3 Zutaten liegen und der Spieler „In den Ofen“ antippt
- **THEN** liegt sie mit ihren Zutaten im Ofen, und der Ausrollbereich ist leer

#### Scenario: Pizza doppelt antippen
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler sie doppelt antippt
- **THEN** liegt sie im Ofen

#### Scenario: Leertaste
- **WHEN** der Spieler beim Zubereiten ist, auf der Pizza mindestens eine Zutat liegt und er die Leertaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Unvollständig
- **WHEN** eine bestellte Portion fehlt, der Spieler den Hinweis dazu schon kennt und er „In den Ofen“ antippt
- **THEN** liegt die Pizza ohne diese Portion im Ofen

#### Scenario: Geht noch nicht
- **WHEN** auf der Pizza keine Zutat liegt oder keine Bestellung an der Reihe ist
- **THEN** ist der Knopf blass, und ein Tipp darauf lässt alles, wie es ist
