## ADDED Requirements

### Requirement: Tageskarte zeigt Neues
Jede Tageskarte SHALL unter „Neu“ zeigen, was an keinem Tag davor vorkam: jede neue Zutat und jedes neue Extra mit Bild und Namen, und an den Tagen 1.1 bis 1.4 die neue Mechanik in einem kurzen Satz.

#### Scenario: Dienstag
- **WHEN** der Spieler 1.2 antippt
- **THEN** stehen unter „Neu“ der Satz „Zutaten selbst schneiden“ und Zwiebel, Paprika und Speck mit Bild

#### Scenario: Sonntag
- **WHEN** der Spieler 1.7 antippt
- **THEN** steht unter „Neu“ nur Mozzarella mit Bild

#### Scenario: Geschaffter Tag
- **WHEN** 1.3 schon zwei Sterne hat und der Spieler ihn antippt
- **THEN** stehen dort „Bisher 2 Sterne“ und unter „Neu“ Basilikum, Rucola und Parmesan

## MODIFIED Requirements

### Requirement: Tag öffnen
Tag 1.1 SHALL immer offen sein, jeder weitere, sobald der Tag davor mindestens einen Stern hat. Offene Tage SHALL sich beliebig oft spielen lassen.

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
