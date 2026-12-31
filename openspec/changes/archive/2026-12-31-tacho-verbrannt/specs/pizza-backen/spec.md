## MODIFIED Requirements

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
