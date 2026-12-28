## ADDED Requirements

### Requirement: Mozzarella schmilzt zu Fladen
Mozzarella SHALL auf der rohen Pizza in weißen Scheiben liegen und beim Backen dort zu weißen Fladen schmelzen. Von zart bis kross SHALL er mit jeder Backstufe mehr braune Flecken bekommen. Von geriebenem Käse SHALL man ihn roh und gebacken an Farbe und Form unterscheiden können.

#### Scenario: Roh und gebacken
- **WHEN** eine rohe Pizza mit 1 Mozzarella im Ofen zart wird
- **THEN** sind keine Scheiben mehr zu sehen, sondern an denselben Stellen weiße Fladen, die breiter sind als die Scheiben

#### Scenario: Zwei Mozzarella
- **WHEN** 2 statt 1 Mozzarella auf der gebackenen Pizza liegen
- **THEN** bedecken die Fladen mindestens anderthalbmal so viel Fläche, und dazwischen sind Sauce und Zutaten zu sehen

#### Scenario: Nur Mozzarella
- **WHEN** auf der Pizza Mozzarella, aber kein geriebener Käse liegt
- **THEN** ist in keiner Backstufe gelber Käse zu sehen

#### Scenario: Beide Käse auf einer Pizza
- **WHEN** der Spieler zum bestellten Käse aus Versehen Mozzarella auflegt und die Pizza klassisch backt
- **THEN** sind gelber Käse und weiße Fladen nebeneinander zu erkennen

### Requirement: Mais und Oliven liegen verstreut
Maiskörner und Olivenringe SHALL einzeln und gleichmäßig über die ganze Pizza verstreut liegen, nicht in Häufchen. Was schon liegt, SHALL an seinem Platz bleiben.

#### Scenario: Eine Portion Mais oder Oliven
- **WHEN** der Spieler eine Portion Mais oder Oliven auf eine leere Pizza legt
- **THEN** liegen in jedem Viertel der Pizza einzelne Körner oder Ringe, innen wie außen, und keine zwei berühren sich

#### Scenario: Zweite Portion füllt Lücken
- **WHEN** der Spieler danach noch eine Portion Mais oder Oliven auflegt
- **THEN** liegt überall mehr, und die erste Portion hat sich nicht bewegt

## MODIFIED Requirements

### Requirement: Zutaten liegen geschnitten
Auf der Pizza und in den Schalen SHALL jede Zutat geschnitten zu sehen sein: Tomaten, Pilze, Salami, Auberginen und Mozzarella in Scheiben, Paprika, Zwiebeln und Oliven in Ringen, Speck in kurzen Streifen, Brokkoli in Röschen, Mais als lose Körner, Käse gerieben. Im Flug SHALL sie ganz sein.

#### Scenario: Schalen
- **WHEN** in der Schale erst 1 und dann 8 Portionen Tomate liegen
- **THEN** sind dort erst wenige und dann viele Tomatenscheiben zu sehen

#### Scenario: Im Flug
- **WHEN** der Spieler Zutaten schneidet
- **THEN** fliegen alle zwölf Zutaten ganz

#### Scenario: Neue Zutaten auf der Pizza
- **WHEN** auf der Pizza je eine Portion Salami, Paprika, Zwiebel und Brokkoli liegt
- **THEN** sind Salamischeiben, grüne Paprikaringe, violette Zwiebelringe und Brokkoliröschen zu sehen, die mit jeder Backstufe dunkler werden

#### Scenario: Mais, Oliven und Aubergine auf der Pizza
- **WHEN** auf der Pizza je eine Portion Mais, Oliven und Aubergine liegt
- **THEN** sind gelbe Maiskörner, schwarze Olivenringe und helle Auberginenscheiben mit violettem Rand zu sehen, die mit jeder Backstufe dunkler werden
