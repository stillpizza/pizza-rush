## ADDED Requirements

### Requirement: Hintergrundmusik im Spiel
Während eines Spiels SHALL Musik laufen, leiser als die Geräusche. Sie SHALL sich ohne hörbare Lücke wiederholen.

#### Scenario: Spiel beginnt
- **WHEN** die Musik an ist und der Spieler ein Spiel beginnt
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

## MODIFIED Requirements

### Requirement: Geräusche abschalten
Der Startbildschirm und das Endbild SHALL einen Schalter für die Geräusche zeigen. Anfangs sind sie an.

#### Scenario: Ausschalten
- **WHEN** der Spieler auf dem Startbildschirm die Geräusche ausschaltet und ein Spiel beginnt
- **THEN** ist kein Geräusch zu hören

#### Scenario: Schlussklang abschalten
- **WHEN** der Schlussklang läuft und der Spieler die Geräusche ausschaltet
- **THEN** verstummt er sofort

#### Scenario: Schalter startet kein Spiel
- **WHEN** der Spieler auf dem Startbildschirm oder dem Endbild den Schalter antippt
- **THEN** ändert sich nur der Schalter, und es beginnt kein Spiel

#### Scenario: Wahl bleibt gespeichert
- **WHEN** der Spieler die Geräusche ausschaltet und die Seite neu lädt
- **THEN** sind sie weiterhin aus

### Requirement: Stille, wenn das Spiel nicht zu sehen ist
Ist das Spiel nicht zu sehen, SHALL es stumm sein.

#### Scenario: App gewechselt
- **WHEN** der Spieler während des Spiels zu einer anderen App oder einem anderen Tab wechselt
- **THEN** verstummen Geräusche und Musik

#### Scenario: Zurück im Spiel
- **WHEN** er zurückkehrt und den Bildschirm berührt
- **THEN** sind Geräusche wieder zu hören, ohne dass Verpasstes nachgeholt wird
- **AND** die Musik läuft an der Stelle weiter, an der sie verstummt ist
