## RENAMED Requirements

- FROM: `### Requirement: Hintergrundmusik im Spiel`
- TO: `### Requirement: Hintergrundmusik`

## MODIFIED Requirements

### Requirement: Hintergrundmusik
Auf dem Startbildschirm und während eines Spiels SHALL Musik laufen, leiser als die Geräusche. Sie SHALL sich ohne hörbare Lücke wiederholen.

#### Scenario: Spiel geöffnet
- **WHEN** die Musik an ist und der Spieler das Spiel mit einer Berührung öffnet
- **THEN** läuft auf dem Startbildschirm die Musik vom Anfang des Stücks

#### Scenario: Spiel beginnt
- **WHEN** auf dem Startbildschirm Musik läuft und der Spieler ein Spiel beginnt
- **THEN** läuft sie ohne Unterbrechung weiter

#### Scenario: Neues Spiel nach dem Spielende
- **WHEN** die Musik an ist und der Spieler auf dem Endbild ein neues Spiel beginnt
- **THEN** läuft die Musik vom Anfang des Stücks

#### Scenario: Langes Spiel
- **WHEN** ein Spiel länger dauert als das Stück mit seinen rund 69 Sekunden
- **THEN** läuft die Musik ohne Pause weiter

#### Scenario: Musik am Spielende
- **WHEN** das Spiel vorbei ist
- **THEN** ist die Musik nach höchstens einer Sekunde verstummt

#### Scenario: Musik noch nicht geladen
- **WHEN** der Spieler ein Spiel beginnt, bevor die Musik geladen ist
- **THEN** beginnt das Spiel sofort, und die Musik setzt ein, sobald sie da ist

### Requirement: Musik abschalten
Der Startbildschirm und das Endbild SHALL einen Schalter für die Musik zeigen, unabhängig von dem für die Geräusche. Anfangs ist sie an.

#### Scenario: Auf dem Startbildschirm ausschalten
- **WHEN** auf dem Startbildschirm Musik läuft und der Spieler sie ausschaltet
- **THEN** ist sie nach höchstens einer Sekunde verstummt

#### Scenario: Auf dem Startbildschirm einschalten
- **WHEN** die Musik aus ist und der Spieler sie auf dem Startbildschirm einschaltet
- **THEN** läuft sie dort sofort vom Anfang des Stücks

#### Scenario: Nur die Musik aus
- **WHEN** der Spieler die Musik ausschaltet und ein Spiel beginnt
- **THEN** sind Geräusche zu hören, aber keine Musik

#### Scenario: Nur die Geräusche aus
- **WHEN** der Spieler die Geräusche ausschaltet und ein Spiel beginnt
- **THEN** ist Musik zu hören, aber kein Geräusch

#### Scenario: Musikschalter startet kein Spiel
- **WHEN** der Spieler auf dem Startbildschirm oder dem Endbild den Schalter für die Musik antippt
- **THEN** ändert sich nur dieser Schalter, und es beginnt kein Spiel

#### Scenario: Wahl für die Musik bleibt gespeichert
- **WHEN** der Spieler die Musik ausschaltet und die Seite neu lädt
- **THEN** ist sie weiterhin aus
