## Purpose

Beschreibt den Entwicklermodus, mit dem sich jeder Tag sofort und schneller testen lässt, ohne den Spielstand zu verändern.

## ADDED Requirements

### Requirement: Entwicklermodus einschalten
Die Einstellungen SHALL einen Schalter „Entwicklermodus“ haben, anfangs aus. Er SHALL gelten, bis der Spieler die App oder den Tab schließt, auch nach dem Neuladen.

#### Scenario: Anfangs aus
- **WHEN** der Spieler die App öffnet und in die Einstellungen geht
- **THEN** steht dort „Entwicklermodus: aus“

#### Scenario: Neu geladen
- **WHEN** der Spieler ihn einschaltet und die Seite neu lädt
- **THEN** ist er noch an

#### Scenario: App geschlossen
- **WHEN** der Spieler ihn einschaltet, die App schließt und wieder öffnet
- **THEN** ist er aus

### Requirement: Alle Tage sind frei
Im Entwicklermodus SHALL jeder Tag der Story offen sein und mindestens einen Stern zeigen. Der gespeicherte Spielstand SHALL sich nicht ändern.

#### Scenario: Ohne Fortschritt
- **WHEN** noch kein Tag geschafft ist und der Spieler mit eingeschaltetem Entwicklermodus die Karte öffnet
- **THEN** hat jeder Tag einen Stern, oben steht „7/21“, und 1.7 lässt sich spielen

#### Scenario: Eigene Sterne bleiben
- **WHEN** 1.1 drei Sterne hat und der Spieler den Entwicklermodus einschaltet
- **THEN** zeigt 1.1 drei Sterne und jeder Tag ohne Stern einen

#### Scenario: Wieder aus
- **WHEN** nur 1.1 geschafft ist, der Spieler im Entwicklermodus 1.5 mit drei Sternen beendet und ihn danach ausschaltet
- **THEN** ist nur 1.1 geschafft, und 1.2 pulsiert

### Requirement: Spiel vorspulen
Im Entwicklermodus SHALL auf allen vier Stationen rechts in der Mitte an derselben Stelle ein Knopf zum Vorspulen stehen, in der Story und im endlosen Spiel. Ein Tipp SHALL die Zeit des ganzen Spiels doppelt so schnell laufen lassen, ein zweiter wieder normal. Solange vorgespult wird, SHALL der Knopf gelb sein. Jedes Spiel SHALL mit normalem Tempo beginnen.

#### Scenario: Doppelt so schnell
- **WHEN** der Spieler den Knopf antippt und 10 Sekunden wartet
- **THEN** sind im Spiel 20 Sekunden vergangen, für Kunden, Geduld und Ofen zugleich

#### Scenario: Station wechseln
- **WHEN** der Spieler am Tresen vorspult und zum Ofen wechselt
- **THEN** läuft das Spiel weiter doppelt so schnell, und der Knopf ist dort gelb

#### Scenario: Zurück zum normalen Tempo
- **WHEN** der Spieler den gelben Knopf antippt
- **THEN** läuft das Spiel normal, und der Knopf ist wieder hell

#### Scenario: Beim Schneiden
- **WHEN** der Spieler vorspult und anfängt zu schneiden
- **THEN** ist der Knopf nicht zu sehen, und alles läuft normal, bis er wieder an einer Station ist

#### Scenario: Ohne Entwicklermodus
- **WHEN** der Entwicklermodus aus ist
- **THEN** gibt es den Knopf auf keiner Station
