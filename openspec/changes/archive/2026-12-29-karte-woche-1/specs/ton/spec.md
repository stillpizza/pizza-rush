# Spec Delta

## MODIFIED Requirements

### Requirement: Hintergrundmusik
Auf dem Startbildschirm, auf der Karte und während eines Spiels SHALL Musik laufen, leiser als die Geräusche. Sie SHALL sich ohne hörbare Lücke wiederholen.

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

#### Scenario: Über die Karte
- **WHEN** auf dem Startbildschirm Musik läuft, der Spieler „Story“ antippt und einen Tag beginnt
- **THEN** läuft sie auf der Karte, während der Fahrt und am Tresen ohne Unterbrechung weiter

#### Scenario: Vom Tagesabschluss zur Karte
- **WHEN** die Musik an ist und der Spieler im Tagesabschluss „Zur Karte“ antippt
- **THEN** läuft auf der Karte die Musik vom Anfang des Stücks
