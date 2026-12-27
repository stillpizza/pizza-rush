# Spec Delta

## ADDED Requirements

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
- **WHEN** der Spieler eine Tomate schneidet
- **THEN** ist das Schneiden einer Tomate zu hören und danach, wie sie in der Schale landet

#### Scenario: Zutat auflegen
- **WHEN** der Spieler eine Tomate aus der Schale auf die Pizza legt
- **THEN** ist zu hören, wie sie dort landet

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

## REMOVED Requirements

### Requirement: Ergebnisse sind hörbar
**Reason**: Eine Pizza kann beim Zubereiten nicht mehr verloren gehen. Stattdessen ist zu hören, wenn Schimmel den Vorrat trifft.
**Migration**: Siehe „Erfolg und Pech sind hörbar“.
