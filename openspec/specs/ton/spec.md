# ton Specification

## Purpose

Beschreibt, welche Geräusche der Spieler wann hört und wie er sie abschaltet.

## Requirements

### Requirement: Handgriffe sind hörbar
Jeder gelungene Handgriff SHALL sofort ein eigenes Geräusch auslösen.

#### Scenario: Boden vorbereiten
- **WHEN** der Spieler einen Teigballen ablegt, ihn dreimal antippt und Sauce darauf verteilt
- **THEN** ist das Ablegen, jeder der drei Tipps und die Sauce je einmal zu hören

#### Scenario: Weiterer Tipp auf den ausgerollten Teig
- **WHEN** der Teig mit 3 Tipps ausgerollt ist und der Spieler ihn noch einmal antippt
- **THEN** ist nichts zu hören

#### Scenario: Zutat schneiden
- **WHEN** der Spieler eine Tomate schneidet, während ein Boden mit Sauce bereitliegt
- **THEN** ist das Schneiden einer Tomate zu hören und danach, wie sie auf der Pizza landet

#### Scenario: Verschiedene Zutaten
- **WHEN** der Spieler nacheinander Tomate, Pilz, Käse und Speck schneidet
- **THEN** klingt jede der vier Zutaten anders

#### Scenario: Mehrere auf einmal
- **WHEN** der Spieler mit einem Wisch zwei Zutaten schneidet
- **THEN** sind beide kurz nacheinander zu hören

#### Scenario: In den Ofen
- **WHEN** die belegte Pizza in den Ofen kommt
- **THEN** ist zu hören, wie sie hineingeschoben wird

### Requirement: Die Ofenglocke meldet die gewünschte Backstufe
Erreicht eine Pizza die gewünschte Backstufe, SHALL einmal eine Glocke läuten. Jeder Ofenplatz SHALL eine eigene Tonhöhe haben.

#### Scenario: Gewünschte Backstufe erreicht
- **WHEN** der Kunde „Fertig“ wünscht und seine Pizza 8 Sekunden im Ofen liegt
- **THEN** läutet die Glocke einmal

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Fertig“ wünscht und seine Pizza „Halbfertig“ oder „Gut gebräunt“ wird
- **THEN** läutet die Glocke nicht

#### Scenario: Verkohlt
- **WHEN** eine Pizza 16 Sekunden im Ofen liegt
- **THEN** ist einmal zu hören, dass sie verkohlt

### Requirement: Ergebnisse sind hörbar
Verkauf, Verlust und Spielende SHALL sich im Klang unterscheiden.

#### Scenario: Verkauft
- **WHEN** eine Pizza verkauft wird
- **THEN** ist die Kasse zu hören, bei Trinkgeld zusätzlich klimpernde Münzen

#### Scenario: Nicht verkauft
- **WHEN** der Spieler eine rohe oder verkohlte Pizza abfertigt
- **THEN** ist statt der Kasse ein dumpfes Geräusch zu hören

#### Scenario: Pizza verloren
- **WHEN** eine Pizza überladen wird oder verdirbt
- **THEN** ist das einmal zu hören

#### Scenario: Geld reicht nicht
- **WHEN** das Konto 1 € zeigt und der Spieler einen Teigballen ablegen will
- **THEN** ist ein kurzes Warngeräusch zu hören

#### Scenario: Spiel vorbei
- **WHEN** das Spiel vorbei ist
- **THEN** ist der Schlussklang einmal zu hören

### Requirement: Geräusche abschalten
Der Startbildschirm und das Endbild SHALL einen Schalter für die Geräusche zeigen. Anfangs sind sie an.

#### Scenario: Ausschalten
- **WHEN** der Spieler auf dem Startbildschirm die Geräusche ausschaltet und ein Spiel beginnt
- **THEN** ist nichts zu hören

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
- **THEN** verstummen die Geräusche

#### Scenario: Zurück im Spiel
- **WHEN** er zurückkehrt und den Bildschirm berührt
- **THEN** sind Geräusche wieder zu hören, ohne dass Verpasstes nachgeholt wird
