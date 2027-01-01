## ADDED Requirements

### Requirement: Besondere Gäste sind zu erkennen
Wer es eilig hat, SHALL am Tresen eine Stoppuhr neben dem Kopf tragen, wer von der Zeitung kommt, einen Notizblock. Das Abzeichen SHALL von der Ankunft bis zum Abholen zu sehen sein, auch wenn andere davor oder dahinter stehen.

#### Scenario: In der Schlange
- **WHEN** ein eiliger Kunde als dritter in der Schlange steht
- **THEN** ist seine Stoppuhr zu sehen

#### Scenario: Gewöhnliche Kunden
- **WHEN** ein Kunde es nicht eilig hat und nicht von der Zeitung ist
- **THEN** trägt er kein Abzeichen

## MODIFIED Requirements

### Requirement: Geduld der Kunden
Die Zufriedenheit eines Kunden SHALL ab seiner Ankunft gleichmäßig sinken, bis er bezahlt hat, und nach 180 Sekunden leer sein. Er SHALL zuerst zufrieden, nach 90 Sekunden ungeduldig und nach 135 Sekunden verärgert sein. Wer es eilig hat, SHALL nach 60 Sekunden ungeduldig, nach 90 verärgert und nach 120 am Ende seiner Geduld sein.

#### Scenario: Gesicht wechselt
- **WHEN** ein Kunde 90 Sekunden da ist
- **THEN** schaut er am Tresen und auf seinem Bestellzettel nicht mehr zufrieden, sondern ungeduldig

#### Scenario: Annehmen hält die Zeit nicht an
- **WHEN** ein Kunde nach 60 Sekunden seine Bestellung aufgibt und seine Pizza 80 Sekunden später bereitsteht
- **THEN** ist er verärgert

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 60 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** sind die Kunden so zufrieden wie vorher

#### Scenario: In Eile
- **WHEN** ein eiliger Kunde 60 Sekunden da ist
- **THEN** ist er ungeduldig und sein Zeitbalken halb leer
