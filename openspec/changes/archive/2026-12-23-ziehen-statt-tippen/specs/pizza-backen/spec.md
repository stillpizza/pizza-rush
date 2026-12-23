# Spec Delta

## ADDED Requirements

### Requirement: Pfeil an fertigen Pizzen
Solange eine Pizza im Ofen fertig oder gut gebräunt ist, SHALL an ihr ein blinkender Pfeil nach rechts zeigen.

#### Scenario: Pizza wird fertig
- **WHEN** eine Pizza 8 Sekunden gebacken hat
- **THEN** blinkt an ihr ein Pfeil nach rechts, zusätzlich zum Symbol für die Backstufe

#### Scenario: Noch nicht fertig oder verkohlt
- **WHEN** eine Pizza roh, halbfertig oder verkohlt ist
- **THEN** ist an ihr kein Pfeil zu sehen

### Requirement: Pizza abfertigen
Schiebt der Spieler eine Pizza im Ofen um mindestens ein Drittel ihrer Breite nach rechts und lässt los, SHALL sie den Ofen verlassen und je nach Backstufe verkauft oder gescheitert sein.

#### Scenario: Verkauft
- **WHEN** der Spieler eine halbfertige, fertige oder gut gebräunte Pizza nach rechts hinausschiebt
- **THEN** gleitet sie nach rechts aus dem Bild, „Verkauft!“ erscheint mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Gescheitert
- **WHEN** der Spieler eine rohe oder verkohlte Pizza nach rechts hinausschiebt
- **THEN** gleitet sie nach rechts aus dem Bild, „Gescheitert!“ erscheint mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Zu kurz geschoben
- **WHEN** der Spieler eine Pizza nur ein kleines Stück nach rechts schiebt, nach links oder oben zieht oder nur antippt
- **THEN** liegt sie nach dem Loslassen wieder an ihrem Platz und backt weiter

#### Scenario: Boden bleibt, wo er ist
- **WHEN** der Spieler eine Pizza im Ofen schiebt
- **THEN** bewegt sich der Pizzaboden auf den Spalten nicht

## REMOVED Requirements

### Requirement: Pizza herausholen
**Reason**: Doppeltippen passt nicht zur übrigen Bedienung, bei der alles gezogen wird.
**Migration**: Ersetzt durch „Pizza abfertigen“: Die Pizza wird nach rechts aus dem Ofen geschoben.
