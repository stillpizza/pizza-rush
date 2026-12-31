## MODIFIED Requirements

### Requirement: Geräusche abschalten
Die Einstellungen, das Pause-Menü und das Endbild SHALL einen Schalter für die Geräusche zeigen. Anfangs sind sie an.

#### Scenario: Ausschalten
- **WHEN** der Spieler in den Einstellungen die Geräusche ausschaltet und ein Spiel beginnt
- **THEN** ist kein Geräusch zu hören

#### Scenario: Schlussklang abschalten
- **WHEN** der Schlussklang läuft und der Spieler die Geräusche ausschaltet
- **THEN** verstummt er sofort

#### Scenario: Schalter startet kein Spiel
- **WHEN** der Spieler in den Einstellungen oder auf dem Endbild den Schalter antippt
- **THEN** ändert sich nur der Schalter, und es beginnt kein Spiel

#### Scenario: Wahl bleibt gespeichert
- **WHEN** der Spieler die Geräusche ausschaltet und die Seite neu lädt
- **THEN** sind sie weiterhin aus

#### Scenario: In der Pause
- **WHEN** der Spieler im Pause-Menü die Geräusche ausschaltet und „Weiter“ antippt
- **THEN** ist im laufenden Spiel kein Geräusch mehr zu hören, und die Musik läuft weiter

### Requirement: Musik abschalten
Die Einstellungen, das Pause-Menü und das Endbild SHALL einen Schalter für die Musik zeigen, unabhängig von dem für die Geräusche. Anfangs ist sie an.

#### Scenario: Auf dem Startbildschirm ausschalten
- **WHEN** auf dem Startbildschirm Musik läuft und der Spieler sie in den Einstellungen ausschaltet
- **THEN** ist sie nach höchstens einer Sekunde verstummt

#### Scenario: Auf dem Startbildschirm einschalten
- **WHEN** die Musik aus ist und der Spieler sie in den Einstellungen einschaltet
- **THEN** läuft sie dort sofort vom Anfang des Stücks

#### Scenario: Nur die Musik aus
- **WHEN** der Spieler die Musik ausschaltet und ein Spiel beginnt
- **THEN** sind Geräusche zu hören, aber keine Musik

#### Scenario: Nur die Geräusche aus
- **WHEN** der Spieler die Geräusche ausschaltet und ein Spiel beginnt
- **THEN** ist Musik zu hören, aber kein Geräusch

#### Scenario: Musikschalter startet kein Spiel
- **WHEN** der Spieler in den Einstellungen oder auf dem Endbild den Schalter für die Musik antippt
- **THEN** ändert sich nur dieser Schalter, und es beginnt kein Spiel

#### Scenario: Wahl für die Musik bleibt gespeichert
- **WHEN** der Spieler die Musik ausschaltet und die Seite neu lädt
- **THEN** ist sie weiterhin aus

#### Scenario: Musik in der Pause umschalten
- **WHEN** Musik läuft und der Spieler das Spiel anhält, die Musik aus- und wieder einschaltet
- **THEN** läuft sie nach dem Anhalten zunächst weiter, verstummt nach höchstens einer Sekunde und beginnt dann von vorn
