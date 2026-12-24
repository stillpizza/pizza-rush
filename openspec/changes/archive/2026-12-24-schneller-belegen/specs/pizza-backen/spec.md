# Spec Delta

## ADDED Requirements

### Requirement: Backleisten über den Ofenplätzen
Liegt an einem Platz im Ofen eine Pizza, SHALL senkrecht darüber direkt unter dem Bestellzettel eine Leiste mit den fünf Backstufen stehen. Ein Zeiger SHALL zeigen, wie weit die Pizza ist, und die gewünschte Stufe SHALL markiert sein.

#### Scenario: Pizza kommt in den Ofen
- **WHEN** eine Pizza in den zweiten Platz im Ofen kommt
- **THEN** erscheint über dem zweiten Platz ihre Leiste, der Zeiger steht am Anfang, und die gewünschte Stufe ist markiert

#### Scenario: Leerer Platz
- **WHEN** an einem Platz im Ofen keine Pizza liegt
- **THEN** ist über ihm keine Leiste zu sehen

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

### Requirement: Mehrere Pizzen backen
Der Ofen SHALL quer über der Arbeitsfläche liegen und nebeneinander Platz für drei Pizzen haben, und jede SHALL unabhängig von den anderen backen.

#### Scenario: Zwei Pizzen
- **WHEN** der Spieler 5 Sekunden nach der ersten eine zweite Pizza in den Ofen schiebt
- **THEN** liegen beide sichtbar im Ofen, die erste ist halbfertig und die zweite roh

#### Scenario: Ofen voll
- **WHEN** drei Pizzen im Ofen liegen und der Spieler die Schaufel für eine vierte benutzt
- **THEN** bleibt sie mit ihren Zutaten auf der Arbeitsfläche und kann weiter belegt werden

### Requirement: Pizzaschaufel bringt die Pizza in den Ofen
Rechts neben dem Ofen SHALL eine Pizzaschaufel liegen. Erreicht der Spieler mit der gezogenen Schaufel die belegte Pizza, tippt er die Schaufel oder die belegte Pizza innerhalb von 0,4 Sekunden zweimal an oder drückt er die Leertaste, SHALL die belegte Pizza von der Arbeitsfläche in den ersten freien Platz im Ofen kommen und backen.

#### Scenario: Schaufel antippen
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler die Schaufel doppelt antippt
- **THEN** liegt sie mit ihren Zutaten im Ofen, der Ausrollbereich ist leer, die Anzeige steht auf 0, und die Zutaten fliegen ohne Pause weiter

#### Scenario: Schaufel ziehen
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler die Schaufel auf sie zieht
- **THEN** liegt sie im Ofen, noch bevor der Spieler loslässt, und die Schaufel kehrt nach dem Loslassen an ihren Platz zurück

#### Scenario: Schaufel nur einmal angetippt
- **WHEN** der Spieler die Schaufel einmal antippt oder sie zieht, ohne die Pizza zu erreichen
- **THEN** bleibt die Pizza auf der Arbeitsfläche

#### Scenario: Pizza doppelt antippen
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler sie doppelt antippt
- **THEN** liegt sie im Ofen

#### Scenario: Leertaste
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler die Leertaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Noch nichts belegt
- **WHEN** der Teig noch keine Zutaten hat oder der Ausrollbereich leer ist und der Spieler die Schaufel zieht oder doppelt antippt
- **THEN** passiert nichts

#### Scenario: Schaufel zeigt, ob sie bereit ist
- **WHEN** die erste Zutat auf der Pizza landet
- **THEN** leuchtet die Schaufel, und sie wird wieder blass, sobald die Pizza im Ofen ist
