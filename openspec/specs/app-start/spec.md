# app-start Specification

## Purpose

Beschreibt, was vom Öffnen der App bis zum Startbildschirm passiert: Ladebild, neue Version, Wartezeit.

## Requirements

### Requirement: Neueste Version von selbst laden
Beim Öffnen und bei jeder Rückkehr in die App SHALL das Spiel prüfen, ob eine andere Version veröffentlicht ist, und sie dann von selbst laden. Das SHALL nur auf dem Startbildschirm und der Karte passieren, solange dort keine Tafel offen ist. Ein laufendes Spiel SHALL es nie unterbrechen. Für dieselbe Version SHALL es höchstens einmal neu laden, bis die App geschlossen wird.

#### Scenario: Neue Version beim Öffnen
- **WHEN** eine neue Version veröffentlicht ist und der Spieler mit der alten auf den Startbildschirm kommt
- **THEN** lädt das Spiel sich einmal neu, und Sterne, Highscore und Einstellungen sind noch da

#### Scenario: Mitten im Spiel
- **WHEN** der Spieler mitten in einem Spiel in die App zurückkommt und es inzwischen eine neue Version gibt
- **THEN** läuft das Spiel weiter, und die neue Version lädt erst, wenn er wieder auf dem Startbildschirm oder der Karte ist

#### Scenario: Seite noch alt
- **WHEN** nach dem Neuladen trotzdem noch die alte Version kommt
- **THEN** lädt das Spiel nicht noch einmal neu

#### Scenario: Ohne Netz
- **WHEN** die Prüfung keine Antwort bekommt
- **THEN** startet und läuft das Spiel wie sonst, ohne Meldung

### Requirement: Ladebild
Vom Öffnen bis der Startbildschirm zu sehen ist, SHALL sich auf dunklem Grund eine Pizza drehen. Bei „Bewegung reduzieren“ SHALL sie stillstehen.

#### Scenario: Langsam geladen
- **WHEN** das Programm noch lädt
- **THEN** ist die Pizza schon zu sehen, und sie verschwindet, sobald der Startbildschirm da ist

#### Scenario: Sofort losgespielt
- **WHEN** der Spieler ein Spiel wählt, bevor alle Bilder dafür geladen sind
- **THEN** ist kurz wieder die Pizza zu sehen, und danach beginnt das Spiel
