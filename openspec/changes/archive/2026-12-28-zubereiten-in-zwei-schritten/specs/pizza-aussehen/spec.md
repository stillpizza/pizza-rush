# pizza-aussehen Specification Delta

## MODIFIED Requirements

### Requirement: Zutaten liegen geschnitten
Auf der Pizza und in den Schalen SHALL jede Zutat geschnitten zu sehen sein: Tomaten, Pilze und Salami in Scheiben, Paprika und Zwiebeln in Ringen, Speck in kurzen Streifen, Brokkoli in Röschen, Käse gerieben. Im Flug SHALL sie ganz sein.

#### Scenario: Schalen
- **WHEN** in der Schale erst 1 und dann 8 Portionen Tomate liegen
- **THEN** sind dort erst wenige und dann viele Tomatenscheiben zu sehen

#### Scenario: Im Flug
- **WHEN** der Spieler Zutaten schneidet
- **THEN** fliegen alle acht Zutaten ganz

#### Scenario: Neue Zutaten auf der Pizza
- **WHEN** auf der Pizza je eine Portion Salami, Paprika, Zwiebel und Brokkoli liegt
- **THEN** sind Salamischeiben, grüne Paprikaringe, violette Zwiebelringe und Brokkoliröschen zu sehen, die mit jeder Backstufe dunkler werden
