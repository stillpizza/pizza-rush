# Spec Delta

## MODIFIED Requirements

### Requirement: Pizza abfertigen
Eine Pizza SHALL den Ofen verlassen und je nach Backstufe verkauft oder gescheitert sein, wenn der Spieler sie um mindestens ein Drittel ihrer Breite nach rechts schiebt und loslässt oder sie innerhalb von 0,4 Sekunden zweimal antippt. Ein Doppelklick wirkt wie doppeltes Antippen.

#### Scenario: Verkauft
- **WHEN** der Spieler eine halbfertige, fertige oder gut gebräunte Pizza nach rechts hinausschiebt oder doppelt antippt
- **THEN** gleitet sie nach rechts aus dem Bild, „Verkauft!“ erscheint mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Gescheitert
- **WHEN** der Spieler eine rohe oder verkohlte Pizza nach rechts hinausschiebt oder doppelt antippt
- **THEN** gleitet sie nach rechts aus dem Bild, „Gescheitert!“ erscheint mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Zu kurz geschoben
- **WHEN** der Spieler eine Pizza nur ein kleines Stück nach rechts schiebt oder nach links oder oben zieht
- **THEN** liegt sie nach dem Loslassen wieder an ihrem Platz und backt weiter

#### Scenario: Nur einmal getippt
- **WHEN** der Spieler einmal auf eine Pizza tippt, oder auf zwei verschiedene je einmal
- **THEN** bleiben alle Pizzen im Ofen

#### Scenario: Boden bleibt, wo er ist
- **WHEN** der Spieler eine Pizza im Ofen schiebt oder antippt
- **THEN** bewegt sich der Pizzaboden auf den Spalten nicht
