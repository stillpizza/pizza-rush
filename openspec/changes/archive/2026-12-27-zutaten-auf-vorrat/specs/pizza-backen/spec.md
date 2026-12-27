# Spec Delta

## ADDED Requirements

### Requirement: Fünf Backstufen
Eine Pizza SHALL im Ofen nacheinander roh, ab 6 Sekunden zart, ab 12 Sekunden klassisch, ab 18 Sekunden kross und ab 24 Sekunden verbrannt sein.

#### Scenario: Stufe erkennen
- **WHEN** eine Pizza die nächste Stufe erreicht
- **THEN** sieht sie sichtbar stärker gebacken aus

#### Scenario: Vergessene Pizza
- **WHEN** eine Pizza 60 Sekunden im Ofen liegt
- **THEN** ist sie verbrannt und belegt weiter ihren Platz

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 10 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** ist die Pizza so weit gebacken wie vorher

## MODIFIED Requirements

### Requirement: Pizza in den Ofen bringen
Beim Zubereiten SHALL die belegte Pizza in den ersten freien Platz im Ofen kommen, wenn der Spieler „In den Ofen“ antippt, die Pizza innerhalb von 0,4 Sekunden zweimal antippt oder die Leertaste drückt. Der Spieler bleibt dabei an der Station.

#### Scenario: Knopf
- **WHEN** eine Bestellung an der Reihe ist, auf der Pizza 3 Zutaten liegen und der Spieler „In den Ofen“ antippt
- **THEN** liegt sie mit ihren Zutaten im Ofen, und der Ausrollbereich ist leer

#### Scenario: Pizza doppelt antippen
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler sie doppelt antippt
- **THEN** liegt sie im Ofen

#### Scenario: Leertaste
- **WHEN** der Spieler beim Zubereiten ist, auf der Pizza mindestens eine Zutat liegt und er die Leertaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Geht noch nicht
- **WHEN** auf der Pizza keine Zutat liegt oder keine Bestellung an der Reihe ist
- **THEN** ist der Knopf blass, und ein Tipp darauf lässt alles, wie es ist

## REMOVED Requirements

### Requirement: Backstufen
**Reason**: Eine Pizza kann nicht mehr überladen werden, damit entfällt das Szenario „Überladen beim Backen“. Zeiten und Stufen bleiben.
**Migration**: Siehe „Fünf Backstufen“.
