## MODIFIED Requirements

### Requirement: Tag öffnen
Tag 1.1 SHALL immer offen sein, jeder weitere, sobald der Tag davor mindestens einen Stern hat. Im Entwicklermodus SHALL jeder Tag offen sein. Offene Tage SHALL sich beliebig oft spielen lassen.

#### Scenario: Ein Stern genügt
- **WHEN** der Spieler 1.1 mit 8 $ Gewinn beendet und zur Karte geht
- **THEN** hat 1.1 einen Stern, und 1.2 pulsiert

#### Scenario: Nicht geschafft
- **WHEN** der Spieler 1.1 mit 7 $ Gewinn beendet und zur Karte geht
- **THEN** hat 1.1 keinen Stern und pulsiert, und 1.2 ist grau

#### Scenario: Noch zu
- **WHEN** 1.2 noch nicht geschafft ist und der Spieler 1.3 antippt
- **THEN** erscheint kurz „Erst 1.2 schaffen“, und keine Tageskarte öffnet sich

#### Scenario: Woche geschafft
- **WHEN** alle sieben Tage mindestens einen Stern haben
- **THEN** pulsiert kein Tag, und jeder lässt sich noch einmal spielen

#### Scenario: Entwicklermodus
- **WHEN** der Entwicklermodus an ist, 1.2 noch nicht geschafft ist und der Spieler 1.3 antippt
- **THEN** öffnet sich die Tageskarte von 1.3
