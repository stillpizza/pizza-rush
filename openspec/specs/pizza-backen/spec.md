# pizza-backen Specification

## Purpose

Beschreibt, wie der Spieler belegte Pizzen in den Ofen bringt, wie sie dort backen und was beim Herausholen passiert.

## Requirements

### Requirement: Mehrere Pizzen backen
Der Ofen SHALL quer über der Arbeitsfläche liegen und nebeneinander Platz für drei Pizzen haben, und jede SHALL unabhängig von den anderen backen.

#### Scenario: Zwei Pizzen
- **WHEN** der Spieler 5 Sekunden nach der ersten eine zweite Pizza in den Ofen schiebt
- **THEN** liegen beide sichtbar im Ofen, die erste ist halbfertig und die zweite roh

#### Scenario: Ofen voll
- **WHEN** drei Pizzen im Ofen liegen und der Spieler die Schaufel für eine vierte antippt
- **THEN** bleibt sie mit ihren Zutaten auf der Arbeitsfläche und kann weiter belegt werden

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
Solange eine Pizza im Ofen genau die Backstufe hat, die ihr Kunde wünscht, SHALL an ihr ein blinkender Pfeil nach oben zeigen.

#### Scenario: Pizza wird fertig
- **WHEN** der Kunde „Fertig“ wünscht und seine Pizza 8 Sekunden gebacken hat
- **THEN** blinkt an ihr ein Pfeil nach oben, zusätzlich zum Symbol für die Backstufe, und verschwindet, wenn sie nach 12 Sekunden gut gebräunt ist

#### Scenario: Noch nicht fertig oder verkohlt
- **WHEN** eine Pizza roh oder verkohlt ist, oder der Kunde „Gut gebräunt“ wünscht und sie erst fertig ist
- **THEN** ist an ihr kein Pfeil zu sehen

#### Scenario: Halbfertig gewünscht
- **WHEN** der Kunde „Halbfertig“ wünscht und seine Pizza 4 Sekunden gebacken hat
- **THEN** blinkt der Pfeil, bis sie nach 8 Sekunden fertig ist

### Requirement: Pizza abfertigen
Eine Pizza SHALL den Ofen verlassen und je nach Backstufe verkauft oder gescheitert sein, wenn der Spieler sie um mindestens ihre halbe Breite nach oben schiebt und loslässt oder sie innerhalb von 0,4 Sekunden zweimal antippt. Ein Doppelklick wirkt wie doppeltes Antippen.

#### Scenario: Verkauft
- **WHEN** der Spieler eine halbfertige, fertige oder gut gebräunte Pizza nach oben hinausschiebt oder doppelt antippt
- **THEN** fliegt sie nach oben zum Bestellzettel, „Verkauft!“ erscheint mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Gescheitert
- **WHEN** der Spieler eine rohe oder verkohlte Pizza nach oben hinausschiebt oder doppelt antippt
- **THEN** fliegt sie nach oben zum Bestellzettel, „Gescheitert!“ erscheint mit der Backstufe, und der Platz im Ofen ist frei

#### Scenario: Zu kurz geschoben
- **WHEN** der Spieler eine Pizza nur ein kleines Stück nach oben schiebt oder zur Seite oder nach unten zieht
- **THEN** liegt sie nach dem Loslassen wieder an ihrem Platz und backt weiter

#### Scenario: Nur einmal getippt
- **WHEN** der Spieler einmal auf eine Pizza tippt, oder auf zwei verschiedene je einmal
- **THEN** bleiben alle Pizzen im Ofen

#### Scenario: Boden bleibt, wo er ist
- **WHEN** der Spieler eine Pizza im Ofen schiebt oder antippt
- **THEN** bleibt der Teig auf der Arbeitsfläche unverändert, und keine Zutat ist getroffen

### Requirement: Pizzaschaufel bringt die Pizza in den Ofen
Rechts neben dem Ofen SHALL eine Pizzaschaufel liegen. Tippt der Spieler sie an oder drückt die Leertaste, SHALL die belegte Pizza von der Arbeitsfläche in den ersten freien Platz im Ofen kommen und backen.

#### Scenario: Schaufel antippen
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler die Schaufel antippt
- **THEN** liegt sie mit ihren Zutaten im Ofen, der Ausrollbereich ist leer, die Anzeige steht auf 0, und die Zutaten fliegen ohne Pause weiter

#### Scenario: Leertaste
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler die Leertaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Noch nichts belegt
- **WHEN** der Teig noch keine Zutaten hat oder der Ausrollbereich leer ist und der Spieler die Schaufel antippt
- **THEN** passiert nichts

#### Scenario: Schaufel zeigt, ob sie bereit ist
- **WHEN** die erste Zutat auf der Pizza landet
- **THEN** leuchtet die Schaufel, und sie wird wieder blass, sobald die Pizza im Ofen ist
