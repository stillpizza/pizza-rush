# einstellungen Specification

## Purpose

Beschreibt, wie der Spieler Lautstärke und Tutorials einstellt und die Tutorials zurücksetzt.

## Requirements

### Requirement: Einstellungen öffnen und schließen
Der Startbildschirm SHALL oben rechts ein Zahnrad zeigen, mit und ohne Fortschritt. Es SHALL die Einstellungen öffnen, eine Tafel mit Geräuschen, Musik und Tutorials. „Schließen“ oder die Esc-Taste SHALL sie schließen. Jede Änderung SHALL sofort gelten und nach dem Neuladen noch da sein.

#### Scenario: Öffnen und schließen
- **WHEN** der Spieler das Zahnrad und danach „Schließen“ antippt
- **THEN** ist wieder der Startbildschirm zu sehen, und es hat kein Spiel begonnen

#### Scenario: Dahinter passiert nichts
- **WHEN** die Einstellungen offen sind und der Spieler neben die Tafel tippt oder die Leertaste drückt
- **THEN** bleiben sie offen, und es beginnt kein Spiel

#### Scenario: Neu geladen
- **WHEN** der Spieler die Musik auf die Hälfte stellt, die Tutorials im endlosen Spiel ausschaltet und die Seite neu lädt
- **THEN** steht beides in den Einstellungen wie zuvor

### Requirement: Lautstärke einstellen
Geräusche und Musik SHALL je einen Regler haben, der sich ziehen und antippen lässt. Anfangs SHALL er ganz rechts stehen. Ganz links SHALL ausschalten, jede andere Stelle einschalten.

#### Scenario: Musik leiser
- **WHEN** Musik läuft und der Spieler ihren Regler nach links zieht
- **THEN** wird sie schon beim Ziehen leiser und beginnt nicht von vorn

#### Scenario: Geräusche leiser
- **WHEN** der Spieler den Regler für Geräusche verschiebt und loslässt
- **THEN** ist ein Geräusch in der neuen Lautstärke zu hören, und die Musik ist so laut wie vorher

#### Scenario: Neben dem Regler weitergezogen
- **WHEN** der Spieler den Regler greift und der Finger beim Ziehen darüber oder darunter gerät
- **THEN** folgt der Regler weiter, bis der Finger loslässt

#### Scenario: Ganz nach links
- **WHEN** der Regler für Musik auf der Hälfte steht und der Spieler ihn ganz nach links zieht
- **THEN** steht der Schalter auf „Musik: aus“
- **AND** schaltet er sie wieder ein, steht der Regler auf der Hälfte

#### Scenario: Regler bei ausgeschaltetem Ton
- **WHEN** die Geräusche aus sind und der Spieler ihren Regler in die Mitte zieht
- **THEN** steht der Schalter auf „Geräusche: an“

### Requirement: Tutorials ein- und ausschalten
Unter „Tutorials“ SHALL je ein Schalter für Story und endloses Spiel stehen, beide anfangs an. Ist einer aus, SHALL in diesem Modus kein Hinweis erscheinen.

#### Scenario: In der Story aus
- **WHEN** der Spieler die Tutorials für die Story ausschaltet und am Tag 1.1 eine nicht bestellte Zutat auflegt
- **THEN** landet sie ohne Hinweis auf der Pizza

#### Scenario: Getrennt
- **WHEN** die Tutorials für die Story aus sind und der Spieler im endlosen Spiel zum ersten Mal eine nicht bestellte Zutat auflegt
- **THEN** erscheint der Hinweis dazu

#### Scenario: Wieder an
- **WHEN** der Spieler die Tutorials wieder einschaltet, nachdem er ohne sie gespielt hat
- **THEN** kommen alle Hinweise, die er noch nie gelesen hat

### Requirement: Tutorials zurücksetzen
„Tutorials zurücksetzen“ SHALL alle Hinweise in beiden Modi noch einmal erscheinen lassen. Sterne, Tage und Schalter SHALL bleiben. Danach SHALL auf dem Knopf „Alle Tutorials kommen wieder“ stehen, bis die Einstellungen geschlossen sind.

#### Scenario: Mit Fortschritt
- **WHEN** der Spieler fünf Sterne und alle Hinweise gelesen hat, die Tutorials zurücksetzt und am Tag 1.2 zum ersten Mal schneidet
- **THEN** erscheint „So schneidest du“, und er hat noch fünf Sterne

#### Scenario: Ausgeschaltet
- **WHEN** die Tutorials in beiden Modi aus sind und der Spieler sie zurücksetzt
- **THEN** bleiben sie aus

#### Scenario: Zwei Tabs
- **WHEN** das Spiel in zwei Tabs offen ist, der Spieler im ersten die Tutorials zurücksetzt und im zweiten einen Tag beendet
- **THEN** kommen die Hinweise nach dem Neuladen trotzdem noch einmal
