# Spec Delta

## ADDED Requirements

### Requirement: Backleisten oben im Bild
Für jede Pizza im Ofen SHALL oben rechts unter dem Bestellzettel eine Leiste mit den fünf Backstufen stehen, in derselben Reihenfolge wie die Plätze im Ofen. Ein Zeiger SHALL zeigen, wie weit die Pizza ist, und die gewünschte Stufe SHALL markiert sein.

#### Scenario: Pizza kommt in den Ofen
- **WHEN** eine Pizza in den zweiten Platz im Ofen kommt
- **THEN** erscheint an zweiter Stelle ihre Leiste, der Zeiger steht am Anfang, und die gewünschte Stufe ist markiert

#### Scenario: Zeiger wandert
- **WHEN** eine Pizza 10 Sekunden gebacken hat
- **THEN** steht der Zeiger in der Mitte der dritten Stufe, und nach 20 Sekunden bleibt er am Ende stehen

#### Scenario: Wunsch erreicht
- **WHEN** eine Pizza die gewünschte Stufe erreicht
- **THEN** leuchtet ihre Leiste gelb, bis die Stufe vorbei ist

#### Scenario: Abgefertigt
- **WHEN** der Spieler eine Pizza abfertigt
- **THEN** verschwindet ihre Leiste, und die anderen bleiben an ihrer Stelle

## MODIFIED Requirements

### Requirement: Pizzaschaufel bringt die Pizza in den Ofen
Rechts neben dem Ofen SHALL eine Pizzaschaufel liegen. Tippt der Spieler sie an, drückt die Leertaste oder tippt die belegte Pizza innerhalb von 0,4 Sekunden zweimal an, SHALL die belegte Pizza von der Arbeitsfläche in den ersten freien Platz im Ofen kommen und backen.

#### Scenario: Schaufel antippen
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler die Schaufel antippt
- **THEN** liegt sie mit ihren Zutaten im Ofen, der Ausrollbereich ist leer, die Anzeige steht auf 0, und die Zutaten fliegen ohne Pause weiter

#### Scenario: Leertaste
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler die Leertaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Pizza doppelt antippen
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler sie doppelt antippt
- **THEN** liegt sie im Ofen

#### Scenario: Noch nichts belegt
- **WHEN** der Teig noch keine Zutaten hat oder der Ausrollbereich leer ist und der Spieler die Schaufel antippt
- **THEN** passiert nichts

#### Scenario: Schaufel zeigt, ob sie bereit ist
- **WHEN** die erste Zutat auf der Pizza landet
- **THEN** leuchtet die Schaufel, und sie wird wieder blass, sobald die Pizza im Ofen ist
