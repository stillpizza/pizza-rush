# Spec Delta

## ADDED Requirements

### Requirement: Pizza in den Ofen bringen
Beim Zubereiten SHALL die belegte Pizza in den ersten freien Platz im Ofen kommen, wenn der Spieler „In den Ofen“ antippt, die Pizza innerhalb von 0,4 Sekunden zweimal antippt oder die Leertaste drückt. Der Spieler bleibt dabei an der Station.

#### Scenario: Knopf
- **WHEN** eine Bestellung an der Reihe ist, auf der Pizza 3 Zutaten liegen und der Spieler „In den Ofen“ antippt
- **THEN** liegt sie mit ihren Zutaten im Ofen, der Ausrollbereich ist leer, und die Zutaten fliegen ohne Pause weiter

#### Scenario: Pizza doppelt antippen
- **WHEN** auf der Pizza mindestens eine Zutat liegt und der Spieler sie doppelt antippt
- **THEN** liegt sie im Ofen

#### Scenario: Leertaste
- **WHEN** der Spieler beim Zubereiten ist, auf der Pizza mindestens eine Zutat liegt und er die Leertaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Geht noch nicht
- **WHEN** auf der Pizza keine Zutat liegt oder keine Bestellung an der Reihe ist
- **THEN** ist der Knopf blass, und ein Tipp darauf lässt alles, wie es ist

### Requirement: Tacho an jeder Pizza
An jeder Pizza im Ofen SHALL ein Tacho stehen: die Nummer der Bestellung und darum ein Ring für die fünf Backstufen. Die gewünschte Stufe SHALL darauf grün markiert sein, und ein Zeiger SHALL zeigen, wie weit die Pizza ist.

#### Scenario: Pizza kommt in den Ofen
- **WHEN** die Pizza zu Bestellung 3 in den Ofen kommt
- **THEN** steht an ihr die 3, der Zeiger steht am Anfang des Rings, und die gewünschte Stufe ist grün

#### Scenario: Zeiger wandert
- **WHEN** eine Pizza 15 Sekunden gebacken hat
- **THEN** steht der Zeiger in der Mitte der dritten Stufe, und nach 30 Sekunden bleibt er am Ende stehen

#### Scenario: Wunsch erreicht
- **WHEN** eine Pizza die gewünschte Stufe erreicht
- **THEN** leuchten sie und ihr Tacho grün, bis die Stufe vorbei ist

### Requirement: Pizza herausholen
Tippt der Spieler im Ofen eine zarte, klassische oder krosse Pizza oder ihren Tacho einmal an, SHALL sie den Ofen verlassen und am Tresen zum Abholen bereitstehen. Eine rohe SHALL liegen bleiben. Eine verbrannte SHALL weggeworfen werden, und ihre Bestellung SHALL wieder zubereitet werden müssen.

#### Scenario: Genau richtig
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza nach 13 Sekunden antippt
- **THEN** ist der Platz im Ofen frei, kurz erscheint „Genau richtig!“, und die Pizza steht am Tresen zum Abholen bereit

#### Scenario: Zu früh oder zu spät
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine zarte oder krosse Pizza antippt
- **THEN** steht sie zum Abholen bereit, und kurz erscheint „Etwas früh“ oder „Etwas spät“

#### Scenario: Noch roh
- **WHEN** der Spieler eine rohe Pizza antippt
- **THEN** erscheint kurz „Noch roh“, und sie backt weiter

#### Scenario: Verbrannt
- **WHEN** die Zettel 1 und 2 hängen, Pizza 1 verbrannt ist und der Spieler sie antippt
- **THEN** verschwindet sie, ihr Platz ist frei, und beim Zubereiten ist wieder Bestellung 1 an der Reihe

#### Scenario: Nummer bleibt
- **WHEN** der Spieler Pizza 2 vor Pizza 1 herausholt
- **THEN** steht am Tresen die Pizza mit der Nummer 2 bereit

## MODIFIED Requirements

### Requirement: Mehrere Pizzen backen
Der Ofen SHALL eine eigene Station sein und Platz für drei Pizzen haben, und jede SHALL unabhängig von den anderen backen.

#### Scenario: Zwei Pizzen
- **WHEN** der Spieler 7 Sekunden nach der ersten eine zweite Pizza in den Ofen bringt
- **THEN** liegen beide sichtbar im Ofen, die erste ist zart und die zweite roh

#### Scenario: Ofen voll
- **WHEN** drei Pizzen im Ofen liegen und der Spieler eine vierte hineinbringen will
- **THEN** steht auf dem Knopf „Ofen ist voll“, und sie bleibt mit ihren Zutaten auf der Arbeitsfläche und kann weiter belegt werden

### Requirement: Backstufen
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

#### Scenario: Überladen beim Backen
- **WHEN** die nächste Pizza überladen wird, während eine im Ofen liegt
- **THEN** backt die Pizza im Ofen weiter

## REMOVED Requirements

### Requirement: Pfeil an fertigen Pizzen
**Reason**: Der grüne Tacho zeigt, wann die Pizza heraus muss.
**Migration**: Siehe „Tacho an jeder Pizza“.

### Requirement: Pizza abfertigen
**Reason**: Die Pizza geht nicht mehr aus dem Ofen direkt an den Kunden. Schieben ist nicht mehr nötig, ein Tipp genügt.
**Migration**: Siehe „Pizza herausholen“ und „Abkassieren“ in `tresen`.

### Requirement: Pizzaschaufel bringt die Pizza in den Ofen
**Reason**: Arbeitsfläche und Ofen sind nicht mehr gleichzeitig zu sehen.
**Migration**: Siehe „Pizza in den Ofen bringen“.

### Requirement: Backleisten über den Ofenplätzen
**Reason**: Der Tacho zeigt dasselbe direkt an der Pizza und braucht keine Farbskala der Bräunung.
**Migration**: Siehe „Tacho an jeder Pizza“.
