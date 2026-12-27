# Spec Delta

## ADDED Requirements

### Requirement: Ofenglocke läutet auf jeder Station
Erreicht eine Pizza die gewünschte Backstufe, SHALL auf jeder Station einmal eine Glocke läuten. Jeder Ofenplatz SHALL eine eigene Tonhöhe haben.

#### Scenario: Gewünschte Backstufe erreicht
- **WHEN** der Kunde „Klassisch“ wünscht, seine Pizza 12 Sekunden im Ofen liegt und der Spieler am Tresen ist
- **THEN** läutet die Glocke einmal

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Klassisch“ wünscht und seine Pizza zart oder kross wird
- **THEN** läutet die Glocke nicht

#### Scenario: Verbrannt
- **WHEN** eine Pizza 24 Sekunden im Ofen liegt
- **THEN** ist einmal zu hören, dass sie verbrennt

## MODIFIED Requirements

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

#### Scenario: Bestellung annehmen
- **WHEN** der Spieler eine Bestellung annimmt
- **THEN** ist zu hören, wie der Zettel aufgehängt wird

#### Scenario: In den Ofen
- **WHEN** die belegte Pizza in den Ofen kommt
- **THEN** ist zu hören, wie sie hineingeschoben wird

### Requirement: Ergebnisse sind hörbar
Verkauf, Verlust und Spielende SHALL sich im Klang unterscheiden.

#### Scenario: Verkauft
- **WHEN** der Spieler eine Pizza abkassiert
- **THEN** ist die Kasse zu hören, bei Trinkgeld zusätzlich klimpernde Münzen

#### Scenario: Nicht verkauft
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ist ein dumpfes Geräusch zu hören

#### Scenario: Pizza verloren
- **WHEN** eine Pizza überladen wird oder verdirbt
- **THEN** ist das einmal zu hören

#### Scenario: Geld reicht nicht
- **WHEN** das Konto 1 $ zeigt und der Spieler einen Teigballen ablegen will
- **THEN** ist ein kurzes Warngeräusch zu hören

#### Scenario: Spiel vorbei
- **WHEN** das Spiel vorbei ist
- **THEN** ist der Schlussklang einmal zu hören

## REMOVED Requirements

### Requirement: Die Ofenglocke meldet die gewünschte Backstufe
**Reason**: Neue Backzeiten und Namen der Backstufen. Die Glocke ist jetzt auch an den anderen Stationen wichtig.
**Migration**: Siehe „Ofenglocke läutet auf jeder Station“.
