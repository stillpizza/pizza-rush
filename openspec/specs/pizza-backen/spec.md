# pizza-backen Specification

## Purpose

Beschreibt, wie der Spieler belegte Pizzen in den Ofen schiebt, wie sie dort backen und was beim Herausholen passiert.

## Requirements

### Requirement: Pizza in den Ofen schieben
Lässt der Spieler eine Pizza mit mindestens einer Zutat in der Ofenspalte los, SHALL sie im Ofen liegen und backen. Mit den Pfeiltasten genügt der Schritt in die Ofenspalte.

#### Scenario: Loslassen im Ofen
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler sie in die Ofenspalte zieht und loslässt
- **THEN** liegt sie mit ihren Zutaten im Ofen, in der mittleren Zutatenspalte gibt es sofort einen leeren Boden, die Anzeige steht auf 0, und die Zutaten fallen ohne Pause weiter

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

### Requirement: Pizza herausholen
Tippt der Spieler innerhalb von 0,4 Sekunden zweimal auf dieselbe Pizza im Ofen, SHALL sie herauskommen und je nach Backstufe verkauft oder gescheitert sein. Ein Doppelklick wirkt genauso.

#### Scenario: Verkauft
- **WHEN** der Spieler eine halbfertige, fertige oder gut gebräunte Pizza doppelt antippt
- **THEN** erscheint „Verkauft!“ mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Gescheitert
- **WHEN** der Spieler eine rohe oder verkohlte Pizza doppelt antippt
- **THEN** erscheint „Gescheitert!“ mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Nur einmal getippt
- **WHEN** der Spieler einmal auf eine Pizza tippt, oder auf zwei verschiedene je einmal
- **THEN** bleiben alle Pizzen im Ofen

#### Scenario: Boden bleibt, wo er ist
- **WHEN** der Spieler auf eine Pizza im Ofen tippt
- **THEN** bewegt sich der Pizzaboden nicht
