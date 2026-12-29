# pause Specification

## Purpose

Beschreibt, wie der Spieler ein laufendes Spiel anhält, fortsetzt, neu startet oder beendet.

## Requirements

### Requirement: Spiel anhalten
Auf jeder Station SHALL ganz oben links ein Pause-Knopf stehen, beim Schneiden nicht. Ein Tipp darauf oder die Esc-Taste SHALL das Pause-Menü öffnen. Solange es offen ist, SHALL das Spiel stillstehen.

#### Scenario: Am Tresen
- **WHEN** der Spieler am Tresen den Pause-Knopf antippt
- **THEN** zeigt das Pause-Menü je einen Schalter für Geräusche und Musik sowie „Neu starten“, „Spiel beenden“ und „Weiter“

#### Scenario: Ofen und Kunden
- **WHEN** eine Pizza seit 3 Sekunden im Ofen liegt und der Spieler das Spiel für 60 Sekunden anhält
- **THEN** ist sie danach so weit gebacken wie vorher, die Kunden sind so zufrieden wie vorher, und niemand ist dazugekommen

#### Scenario: Beim Schneiden
- **WHEN** der Spieler Zutaten schneidet
- **THEN** ist kein Pause-Knopf zu sehen, und die Esc-Taste bewirkt nichts

#### Scenario: Etwas in der Hand
- **WHEN** der Spieler eine Zutat aus der Schale zieht und dabei Esc drückt
- **THEN** liegt sie wieder in der Schale und hat nichts gekostet

#### Scenario: Spiel vorbei
- **WHEN** das Endbild zu sehen ist und der Spieler Esc drückt
- **THEN** passiert nichts

### Requirement: Spiel fortsetzen
„Weiter“ oder die Esc-Taste SHALL das Pause-Menü schließen, und das Spiel SHALL sofort dort weitergehen, wo es stand. Was hinter dem Menü liegt, SHALL in der Pause auf nichts reagieren.

#### Scenario: Weiter
- **WHEN** der Spieler beim Belegen anhält und „Weiter“ antippt
- **THEN** ist er wieder beim Belegen, und Pizza, Vorrat, Zettel und Konto sind unverändert

#### Scenario: Esc
- **WHEN** das Pause-Menü offen ist und der Spieler Esc drückt
- **THEN** läuft das Spiel weiter

#### Scenario: Daneben getippt
- **WHEN** das Pause-Menü offen ist und der Spieler auf „In den Ofen“ oder „Tresen“ tippt oder die Taste 1 drückt
- **THEN** bleibt das Menü offen, und dahinter ändert sich nichts

### Requirement: Neu starten und beenden
„Neu starten“ und „Spiel beenden“ SHALL zuerst fragen: „Bist du dir sicher?“. Erst nach „Ja“ SHALL das laufende Spiel verworfen werden, ohne Ergebnis und ohne Endbild. Beenden SHALL am Arbeitstag zur Karte führen, sonst zum Startbildschirm. „Nein, zurück“ oder die Esc-Taste SHALL zum Pause-Menü zurückführen.

#### Scenario: Neu starten
- **WHEN** der Spieler zwei Bestellungen angenommen und Geld ausgegeben hat und „Neu starten“ und „Ja, neu starten“ antippt
- **THEN** ist der Tresen eines neuen Spiels zu sehen: 20 $ auf dem Konto, keine Zettel, leerer Ofen und der Vorrat vom Spielbeginn

#### Scenario: Beenden
- **WHEN** der Spieler im endlosen Spiel „Spiel beenden“ und „Ja, Spiel beenden“ antippt
- **THEN** ist der Startbildschirm mit „Story“ und „Endloses Spiel“ zu sehen

#### Scenario: Arbeitstag beenden
- **WHEN** der Spieler am Tag 1.2 „Spiel beenden“ und „Ja, Spiel beenden“ antippt
- **THEN** ist die Karte zu sehen, der Food Truck steht bei 1.2, und die Sterne sind unverändert

#### Scenario: Am Arbeitstag
- **WHEN** der Spieler am Tag 1.2 3 Pizzen verkauft hat und „Neu starten“ und „Ja, neu starten“ antippt
- **THEN** beginnt derselbe Tag von vorn, mit 20 $ und wieder 6 Kunden, ohne Tagesabschluss

#### Scenario: Doch nicht
- **WHEN** die Rückfrage zu sehen ist und der Spieler „Nein, zurück“ antippt oder Esc drückt
- **THEN** ist wieder das Pause-Menü zu sehen, und das Spiel ist unverändert

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Neu starten“ oder „Spiel beenden“ schnell zweimal antippt
- **THEN** ist die Rückfrage zu sehen, und das Spiel ist nicht verworfen

### Requirement: Automatische Pause
Ist das Spiel während einer Runde nicht mehr zu sehen, SHALL es anhalten und bei der Rückkehr das Pause-Menü zeigen, auch beim Schneiden.

#### Scenario: App gewechselt
- **WHEN** der Spieler während des Spiels für 10 Sekunden in eine andere App oder einen anderen Tab wechselt und zurückkommt
- **THEN** ist das Pause-Menü zu sehen, und nichts ist weitergelaufen

#### Scenario: Schon angehalten
- **WHEN** das Pause-Menü offen ist und der Spieler die App wechselt und zurückkommt
- **THEN** ist es weiterhin offen, und ein Tipp auf „Weiter“ genügt

#### Scenario: Kein laufendes Spiel
- **WHEN** der Spieler vom Startbildschirm oder Endbild in eine andere App wechselt und zurückkommt
- **THEN** ist kein Pause-Menü zu sehen
