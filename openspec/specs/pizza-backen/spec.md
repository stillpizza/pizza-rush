# pizza-backen Specification

## Purpose

Beschreibt, wie der Spieler belegte Pizzen in den Ofen bringt, wie sie dort backen und was beim Herausholen passiert.

## Requirements

### Requirement: Mehrere Pizzen backen
Der Ofen SHALL eine eigene Station sein und Platz für drei Pizzen haben, und jede SHALL unabhängig von den anderen backen.

#### Scenario: Zwei Pizzen
- **WHEN** der Spieler 7 Sekunden nach der ersten eine zweite Pizza in den Ofen bringt
- **THEN** liegen beide sichtbar im Ofen, die erste ist zart und die zweite roh

#### Scenario: Ofen voll
- **WHEN** drei Pizzen im Ofen liegen und der Spieler eine vierte hineinbringen will
- **THEN** steht auf dem Knopf „Ofen ist voll“, und sie bleibt mit ihren Zutaten auf der Arbeitsfläche und kann weiter belegt werden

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

### Requirement: Tacho an jeder Pizza
An jeder Pizza im Ofen SHALL ein Tacho stehen: die Nummer der Bestellung und darum ein Ring für die fünf Backstufen. Die gewünschte Stufe SHALL darauf grün markiert sein, und ein Zeiger SHALL zeigen, wie weit die Pizza ist. Der letzte Abschnitt SHALL rot-schwarz gestreift sein, solange die Pizza nicht verbrannt ist, und danach ganz rot.

#### Scenario: Pizza kommt in den Ofen
- **WHEN** die Pizza zu Bestellung 3 in den Ofen kommt
- **THEN** steht an ihr die 3, der Zeiger steht am Anfang des Rings, die gewünschte Stufe ist grün, und der letzte Abschnitt ist rot-schwarz gestreift

#### Scenario: Zeiger wandert
- **WHEN** eine Pizza 15 Sekunden gebacken hat
- **THEN** steht der Zeiger in der Mitte der dritten Stufe, und nach 30 Sekunden bleibt er am Ende stehen

#### Scenario: Wunsch erreicht
- **WHEN** eine Pizza die gewünschte Stufe erreicht
- **THEN** leuchten sie und ihr Tacho grün, bis der Alarm beginnt

#### Scenario: Kurz vor dem Verbrennen
- **WHEN** der Kunde „Zart“ wünscht und seine Pizza 23 Sekunden gebacken hat
- **THEN** steht der Zeiger kurz vor dem gestreiften Abschnitt, der Fortschritt nach dem grünen Bereich ist rot, und alle Streifen sind noch zu sehen

#### Scenario: Zeiger erreicht den gestreiften Abschnitt
- **WHEN** eine Pizza 24 Sekunden gebacken hat
- **THEN** ist sie verbrannt, der Zeiger steht am Anfang des letzten Abschnitts, und dieser ist ganz rot

#### Scenario: Ohne Wunsch
- **WHEN** am Tag 1.1 eine Pizza in den Ofen kommt
- **THEN** sind zart, klassisch und kross grün, und gleich danach beginnt der gestreifte Abschnitt

### Requirement: Pizza herausholen
Tippt der Spieler im Ofen eine zarte, klassische oder krosse Pizza oder ihren Tacho einmal an, SHALL sie den Ofen verlassen und an der Station Fertig bereitliegen. Eine rohe SHALL liegen bleiben, eine zu früh angetippte nur beim ersten Mal (siehe `hinweise`). Eine verbrannte SHALL weggeworfen werden, und ihre Bestellung SHALL wieder zubereitet werden müssen.

#### Scenario: Genau richtig
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza nach 13 Sekunden antippt
- **THEN** ist der Platz im Ofen frei, kurz erscheint „Genau richtig!“, und die Pizza liegt an der Station Fertig bereit

#### Scenario: Zu früh oder zu spät
- **WHEN** der Kunde „Klassisch“ wünscht, der Spieler die Hinweise dazu schon kennt und er seine zarte oder krosse Pizza antippt
- **THEN** liegt sie an der Station Fertig bereit, und kurz erscheint „Etwas früh“ oder „Etwas spät“

#### Scenario: Noch roh
- **WHEN** der Spieler eine rohe Pizza antippt
- **THEN** erscheint kurz „Noch roh“, und sie backt weiter

#### Scenario: Verbrannt
- **WHEN** die Zettel 1 und 2 hängen, Pizza 1 verbrannt ist und der Spieler sie antippt
- **THEN** verschwindet sie, ihr Platz ist frei, und beim Zubereiten ist wieder Bestellung 1 an der Reihe

#### Scenario: Nummer bleibt
- **WHEN** der Spieler Pizza 2 vor Pizza 1 herausholt
- **THEN** liegt an der Station Fertig die Pizza zu Bestellung 2 bereit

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

### Requirement: Alarm vor dem Verbrennen
Backt eine Pizza länger als gewünscht, SHALL der Ofen Alarm geben, spätestens aber 3 Sekunden, bevor sie verbrennt: Sie und ihr Tacho SHALL pulsierend rot leuchten, und Rauch SHALL aufsteigen, der bis zum Verbrennen dichter wird. Der Alarm SHALL enden, sobald sie herausgeholt oder verbrannt ist.

#### Scenario: Zu lange gebacken
- **WHEN** der Kunde „Klassisch“ wünscht und seine Pizza 18 Sekunden gebacken hat
- **THEN** leuchtet sie nicht mehr grün, sondern pulsierend rot, und Rauch steigt auf

#### Scenario: Noch zu retten
- **WHEN** der Kunde „Klassisch“ wünscht und der Spieler seine Pizza während des Alarms antippt
- **THEN** erscheint kurz „Etwas spät“, sie liegt an der Station Fertig bereit und lässt sich mit Abzug verkaufen

#### Scenario: Kross
- **WHEN** der Kunde „Kross“ wünscht und seine Pizza 21 Sekunden gebacken hat
- **THEN** beginnt der Alarm, und bis Sekunde 24 zählt sie beim Herausholen noch als „Genau richtig!“

#### Scenario: Zart
- **WHEN** der Kunde „Zart“ wünscht und seine Pizza 12 Sekunden gebacken hat
- **THEN** beginnt der Alarm und dauert bis Sekunde 24

#### Scenario: Verbrannt
- **WHEN** eine Pizza 24 Sekunden gebacken hat
- **THEN** endet ihr Alarm, und sie liegt verbrannt im Ofen
