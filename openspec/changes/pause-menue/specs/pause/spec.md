## Purpose

Beschreibt, wie der Spieler ein laufendes Spiel anhält und fortsetzt.

## ADDED Requirements

### Requirement: Spiel anhalten
Während des Spiels SHALL ein Pause-Knopf zu sehen sein: auf jeder Station oben links unter dem Konto, beim Schneiden unten links. Ein Tipp darauf oder die Esc-Taste SHALL das Pause-Menü öffnen. Solange es offen ist, SHALL das Spiel stillstehen.

#### Scenario: Am Tresen
- **WHEN** der Spieler am Tresen den Pause-Knopf antippt
- **THEN** ist das Pause-Menü mit je einem Schalter für Geräusche und Musik und dem Knopf „Weiter“ zu sehen

#### Scenario: Beim Schneiden
- **WHEN** der Spieler beim Schneiden den Pause-Knopf antippt und 10 Sekunden wartet
- **THEN** sind alle Zutaten noch dort, wo sie waren

#### Scenario: Ofen und Kunden
- **WHEN** eine Pizza seit 3 Sekunden im Ofen liegt und der Spieler das Spiel für 60 Sekunden anhält
- **THEN** ist sie danach so weit gebacken wie vorher, die Kunden sind so zufrieden wie vorher, und niemand ist dazugekommen

#### Scenario: Wisch über den Knopf
- **WHEN** ein Wisch beim Schneiden auf dem Pause-Knopf endet oder dort nur beginnt
- **THEN** läuft das Spiel weiter

#### Scenario: Etwas in der Hand
- **WHEN** der Spieler eine Zutat aus der Schale zieht und dabei Esc drückt
- **THEN** liegt sie wieder in der Schale und hat nichts gekostet

#### Scenario: Spiel vorbei
- **WHEN** das Endbild zu sehen ist und der Spieler Esc drückt
- **THEN** passiert nichts

### Requirement: Spiel fortsetzen
„Weiter“ oder die Esc-Taste SHALL das Pause-Menü schließen, und das Spiel SHALL sofort dort weitergehen, wo es stand. Alles andere außer den Schaltern SHALL in der Pause nichts bewirken.

#### Scenario: Weiter
- **WHEN** der Spieler beim Belegen anhält und „Weiter“ antippt
- **THEN** ist er wieder beim Belegen, und Pizza, Vorrat, Zettel und Konto sind unverändert

#### Scenario: Esc
- **WHEN** das Pause-Menü offen ist und der Spieler Esc drückt
- **THEN** läuft das Spiel weiter

#### Scenario: Daneben getippt
- **WHEN** das Pause-Menü offen ist und der Spieler auf „In den Ofen“ oder „Tresen“ tippt oder die Taste 1 drückt
- **THEN** bleibt das Menü offen, und dahinter ändert sich nichts

### Requirement: Automatische Pause
Ist das Spiel während einer Runde nicht mehr zu sehen, SHALL es anhalten und bei der Rückkehr das Pause-Menü zeigen.

#### Scenario: App gewechselt
- **WHEN** der Spieler während des Spiels für 10 Sekunden in eine andere App oder einen anderen Tab wechselt und zurückkommt
- **THEN** ist das Pause-Menü zu sehen, und nichts ist weitergelaufen

#### Scenario: Schon angehalten
- **WHEN** das Pause-Menü offen ist und der Spieler die App wechselt und zurückkommt
- **THEN** ist es weiterhin offen, und ein Tipp auf „Weiter“ genügt

#### Scenario: Kein laufendes Spiel
- **WHEN** der Spieler vom Startbildschirm oder Endbild in eine andere App wechselt und zurückkommt
- **THEN** ist kein Pause-Menü zu sehen
