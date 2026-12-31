# ton Specification

## Purpose

Beschreibt, welche Geräusche und welche Musik der Spieler wann hört und wie er sie abschaltet.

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
- **WHEN** der Spieler eine Tomate schneidet
- **THEN** ist das Schneiden einer Tomate zu hören

#### Scenario: Zutat auflegen
- **WHEN** der Spieler eine Tomate aus der Schale auf die Pizza legt
- **THEN** ist zu hören, wie sie dort landet

#### Scenario: Verschiedene Zutaten
- **WHEN** der Spieler nacheinander alle zwölf Zutaten schneidet
- **THEN** klingt jede anders

#### Scenario: Mehrere auf einmal
- **WHEN** der Spieler mit einem Wisch zwei Zutaten schneidet
- **THEN** sind beide kurz nacheinander zu hören

#### Scenario: Bestellung annehmen
- **WHEN** der Spieler eine Bestellung annimmt
- **THEN** ist zu hören, wie der Zettel aufgehängt wird

#### Scenario: In den Ofen
- **WHEN** die belegte Pizza in den Ofen kommt
- **THEN** ist zu hören, wie sie hineingeschoben wird

#### Scenario: Pizza fertig machen
- **WHEN** der Spieler die Pizza einmal durchschneidet, Parmesan verstreut und sie einpackt
- **THEN** sind Schnitt, Extra und Karton zu hören, und alle drei klingen verschieden

#### Scenario: Extra verstreuen
- **WHEN** der Spieler nacheinander Chiliöl, Oregano und Basilikum über die Pizza zieht
- **THEN** klingt jedes anders, und es ist nur zu hören, solange etwas auf der Pizza landet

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

### Requirement: Stille, wenn das Spiel nicht zu sehen ist
Ist das Spiel nicht zu sehen, SHALL es stumm sein.

#### Scenario: App gewechselt
- **WHEN** der Spieler während des Spiels zu einer anderen App oder einem anderen Tab wechselt
- **THEN** verstummen Geräusche und Musik

#### Scenario: Zurück im Spiel
- **WHEN** er zurückkehrt und den Bildschirm berührt
- **THEN** sind Geräusche wieder zu hören, ohne dass Verpasstes nachgeholt wird
- **AND** die Musik läuft an der Stelle weiter, an der sie verstummt ist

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
- **WHEN** auf dem Startbildschirm Musik läuft, der Spieler „Neues Spiel starten“ antippt und einen Tag beginnt
- **THEN** läuft sie auf der Karte, während der Fahrt und am Tresen ohne Unterbrechung weiter

#### Scenario: Vom Tagesabschluss zur Karte
- **WHEN** die Musik an ist und der Spieler im Tagesabschluss „Zur Karte“ antippt
- **THEN** läuft auf der Karte die Musik vom Anfang des Stücks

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

### Requirement: Ofenglocke läutet auf jeder Station
Erreicht eine Pizza die gewünschte Backstufe, SHALL auf jeder Station und beim Schneiden einmal eine Glocke läuten. Beginnt ihr Alarm, SHALL die Glocke einmal doppelt läuten. Jeder Ofenplatz SHALL eine eigene Tonhöhe haben.

#### Scenario: Gewünschte Backstufe erreicht
- **WHEN** der Kunde „Klassisch“ wünscht, seine Pizza 12 Sekunden im Ofen liegt und der Spieler am Tresen ist
- **THEN** läutet die Glocke einmal

#### Scenario: Zu lange gebacken
- **WHEN** der Kunde „Klassisch“ wünscht, seine Pizza 18 Sekunden im Ofen liegt und der Spieler am Tresen ist
- **THEN** läutet die Glocke einmal doppelt und danach nicht mehr

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Klassisch“ wünscht und seine Pizza zart wird
- **THEN** läutet die Glocke nicht

#### Scenario: Verbrannt
- **WHEN** eine Pizza 24 Sekunden im Ofen liegt
- **THEN** ist einmal zu hören, dass sie verbrennt

### Requirement: Erfolg und Pech sind hörbar
Verkauf, Schimmel, verbrannte Pizza und Spielende SHALL sich im Klang unterscheiden.

#### Scenario: Verkauft
- **WHEN** der Spieler eine Pizza abkassiert
- **THEN** ist die Kasse zu hören, bei Trinkgeld zusätzlich klimpernde Münzen

#### Scenario: Nicht verkauft
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ist ein dumpfes Geräusch zu hören

#### Scenario: Schimmel getroffen
- **WHEN** der Spieler beim Schneiden durch Schimmel wischt
- **THEN** ist das einmal zu hören

#### Scenario: Geld reicht nicht
- **WHEN** das Konto 1 $ zeigt und der Spieler einen Teigballen ablegen will
- **THEN** ist ein kurzes Warngeräusch zu hören

#### Scenario: Spiel vorbei
- **WHEN** das Spiel vorbei ist
- **THEN** ist der Schlussklang einmal zu hören
