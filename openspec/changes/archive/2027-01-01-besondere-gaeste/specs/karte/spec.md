## MODIFIED Requirements

### Requirement: Tageskarte zeigt Neues
Jede Tageskarte SHALL unter „Neu“ zeigen, was an keinem Tag davor vorkam: jede neue Zutat und jedes neue Extra mit Bild und Namen, und an allen Tagen außer 1.6 die neue Mechanik in einem kurzen Satz.

#### Scenario: Dienstag
- **WHEN** der Spieler 1.2 antippt
- **THEN** stehen unter „Neu“ der Satz „Zutaten selbst schneiden“ und Zwiebel, Paprika und Speck mit Bild

#### Scenario: Sonntag
- **WHEN** der Spieler 1.7 antippt
- **THEN** stehen unter „Neu“ der Satz „Zuletzt kommt die Zeitung“ und Mozzarella mit Bild

#### Scenario: Geschaffter Tag
- **WHEN** 1.3 schon zwei Sterne hat und der Spieler ihn antippt
- **THEN** stehen dort „Bisher 2 Sterne“ und unter „Neu“ Basilikum, Rucola und Parmesan

#### Scenario: Freitag
- **WHEN** der Spieler 1.5 antippt
- **THEN** stehen unter „Neu“ der Satz „Manche haben es eilig“ und die vier neuen Öle und Gewürze mit Bild
