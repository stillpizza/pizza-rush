# pizza-backen Specification

## Purpose

Beschreibt, wie der Spieler belegte Pizzen in den Ofen schiebt, wie sie dort backen und was beim Herausholen passiert.

## Requirements

### Requirement: Pizza in den Ofen schieben
Lässt der Spieler eine Pizza mit mindestens einer Zutat in der Ofenspalte los, SHALL sie im Ofen liegen und backen. Mit den Pfeiltasten genügt der Schritt in die Ofenspalte.

#### Scenario: Loslassen im Ofen
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler sie in die Ofenspalte zieht und loslässt
- **THEN** liegt sie mit ihren Zutaten im Ofen, auf den Spalten liegt kein Boden mehr, die Anzeige steht auf 0, und die Zutaten fallen ohne Pause weiter

#### Scenario: Pfeiltaste
- **WHEN** die belegte Pizza in der rechten Zutatenspalte ist und der Spieler die rechte Pfeiltaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Noch nicht losgelassen
- **WHEN** der Spieler die Pizza über die Ofenspalte zieht und ohne loszulassen wieder zurück
- **THEN** ist sie nicht im Ofen und kann weiter belegt werden

#### Scenario: Leerer Boden
- **WHEN** der Spieler einen Boden ohne Zutaten in der Ofenspalte loslässt
- **THEN** rutscht er in die rechte Zutatenspalte zurück

### Requirement: Mehrere Pizzen backen
Im Ofen SHALL Platz für drei Pizzen sein, und jede SHALL unabhängig von den anderen backen.

#### Scenario: Zwei Pizzen
- **WHEN** der Spieler 5 Sekunden nach der ersten eine zweite Pizza in den Ofen schiebt
- **THEN** liegen beide sichtbar im Ofen, die erste ist halbfertig und die zweite roh

#### Scenario: Ofen voll
- **WHEN** drei Pizzen im Ofen liegen und der Spieler eine vierte in der Ofenspalte loslässt
- **THEN** rutscht sie mit ihren Zutaten in die rechte Zutatenspalte zurück

### Requirement: Backstufen
Eine Pizza SHALL im Ofen nacheinander roh, ab 4 Sekunden halbfertig, ab 8 Sekunden fertig, ab 12 Sekunden gut gebräunt und ab 16 Sekunden verkohlt sein.

#### Scenario: Stufe erkennen
- **WHEN** eine Pizza die nächste Stufe erreicht
- **THEN** wird sie sichtbar dunkler, und das Symbol an dieser Pizza wechselt zur neuen Stufe

#### Scenario: Vergessene Pizza
- **WHEN** eine Pizza 60 Sekunden im Ofen liegt
- **THEN** ist sie verkohlt und belegt weiter ihren Platz

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 10 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** ist die Pizza so weit gebacken wie vorher

#### Scenario: Überladen beim Backen
- **WHEN** die nächste Pizza überladen wird, während eine im Ofen liegt
- **THEN** backt die Pizza im Ofen weiter

### Requirement: Pfeil an fertigen Pizzen
Solange eine Pizza im Ofen genau die Backstufe hat, die ihr Kunde wünscht, SHALL an ihr ein blinkender Pfeil nach rechts zeigen.

#### Scenario: Pizza wird fertig
- **WHEN** der Kunde „Fertig“ wünscht und seine Pizza 8 Sekunden gebacken hat
- **THEN** blinkt an ihr ein Pfeil nach rechts, zusätzlich zum Symbol für die Backstufe, und verschwindet, wenn sie nach 12 Sekunden gut gebräunt ist

#### Scenario: Noch nicht fertig oder verkohlt
- **WHEN** eine Pizza roh oder verkohlt ist, oder der Kunde „Gut gebräunt“ wünscht und sie erst fertig ist
- **THEN** ist an ihr kein Pfeil zu sehen

#### Scenario: Halbfertig gewünscht
- **WHEN** der Kunde „Halbfertig“ wünscht und seine Pizza 4 Sekunden gebacken hat
- **THEN** blinkt der Pfeil, bis sie nach 8 Sekunden fertig ist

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
