# Spec Delta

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
