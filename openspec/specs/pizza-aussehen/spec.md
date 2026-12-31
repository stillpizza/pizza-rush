# pizza-aussehen Specification

## Purpose

Beschreibt, wie die Pizza beim Belegen, im Ofen und an der Station Anrichten aussieht und was man ihr dabei ansieht.

## Requirements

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

### Requirement: Eine Portion verteilt sich
Eine Portion SHALL aus mehreren Stücken bestehen, die sich von selbst gleichmäßig über die Pizza verteilen. Was schon liegt, SHALL an seinem Platz bleiben.

#### Scenario: Erste Portion
- **WHEN** der Spieler eine Portion Tomate auf eine leere Pizza legt
- **THEN** liegen dort 4 Scheiben: drei außen in gleichem Abstand und eine weiter innen

#### Scenario: Zweite Portion
- **WHEN** der Spieler danach noch eine Portion Tomate auflegt
- **THEN** liegen dort 8 Scheiben, und die ersten 4 haben sich nicht bewegt

#### Scenario: Volle Pizza
- **WHEN** 8 Portionen auf der Pizza liegen
- **THEN** ragt kein Stück über den Teigrand hinaus

### Requirement: Käsemenge ist zu sehen
Käse SHALL nur zu sehen sein, wenn welcher aufgelegt wurde. Je mehr Portionen, desto mehr von Sauce und Zutaten SHALL er nach dem Backen bedecken, aber nie alles.

#### Scenario: Ohne Käse
- **WHEN** auf der Pizza Tomaten, Pilze und Speck liegen, aber kein Käse
- **THEN** ist beim Zubereiten, in jeder Backstufe im Ofen und an der Station Anrichten kein Käse zu sehen

#### Scenario: Ein Käse
- **WHEN** neben drei anderen Portionen 1 Käse auf der gebackenen Pizza liegt
- **THEN** bedeckt er in einzelnen Flecken etwa ein Viertel der Fläche

#### Scenario: Zwei Käse
- **WHEN** es 2 Käse sind
- **THEN** bedeckt er gut die Hälfte und läuft über einen Teil der Zutaten

#### Scenario: Drei Käse
- **WHEN** es 3 Käse sind
- **THEN** bedeckt er etwa vier Fünftel, und dazwischen schauen noch Zutaten heraus

### Requirement: Backen verändert die ganze Pizza
Teig, Sauce, Käse und Zutaten SHALL mit jeder Backstufe sichtbar dunkler werden. Dieselbe Pizza SHALL an allen Stationen gleich belegt aussehen.

#### Scenario: Käse schmilzt
- **WHEN** eine rohe Pizza mit geriebenem Käse im Ofen zart wird
- **THEN** sind keine Raspel mehr zu sehen, sondern geschmolzener Käse

#### Scenario: Von zart bis kross
- **WHEN** eine Pizza von zart über klassisch zu kross backt
- **THEN** werden Rand und Käse jedes Mal dunkler und bekommen mehr Röstflecken

#### Scenario: Verbrannt
- **WHEN** eine Pizza verbrennt
- **THEN** ist sie fast schwarz

#### Scenario: Vom Ofen zum Anrichten
- **WHEN** der Spieler eine Pizza herausholt und zur Station Anrichten wechselt
- **THEN** liegen dieselben Stücke an denselben Stellen, und der Käse ist gleich verlaufen

### Requirement: Fertige Pizza zeigt Schnitte und Extras
Nach einem Schnitt SHALL zwischen den Stücken ein Spalt zu sehen sein. Die sieben Extras SHALL man auf der Pizza und auf dem Tresen an Form oder Farbe unterscheiden können. Was später kommt, SHALL oben liegen.

#### Scenario: Schnitt
- **WHEN** der Spieler einen Schnitt setzt
- **THEN** ist dort ein Spalt vom Rand bis zum gegenüberliegenden Rand, durch den das Blech zu sehen ist

#### Scenario: Basilikum und Rucola
- **WHEN** Basilikum und Rucola auf derselben Pizza liegen
- **THEN** hat Basilikum breite, glatte Blätter und Rucola lange, schmale mit Zacken, auf der Pizza wie in den Schalen

#### Scenario: Basilikum und Oregano
- **WHEN** Basilikum und Oregano auf derselben Pizza liegen
- **THEN** hat Basilikum große, glatte Blätter, und Oregano besteht aus vielen kleinen Krümeln

#### Scenario: Zwei Öle
- **WHEN** Chiliöl und Knoblauchöl nebeneinander bereitstehen und danach beide auf der Pizza sind
- **THEN** ist die Flasche Chiliöl schlank und rot, die Flasche Knoblauchöl bauchig und goldgelb, und die Fäden auf der Pizza haben dieselben Farben

#### Scenario: Öl und Flocken
- **WHEN** Chiliöl und Chiliflocken auf derselben Pizza sind
- **THEN** ist das Öl ein glänzender Faden, und die Flocken liegen einzeln

#### Scenario: Öl auf Rucola
- **WHEN** der Spieler erst Rucola verstreut und dann Öl darüber träufelt
- **THEN** läuft das Öl über die Blätter, umgekehrt liegen die Blätter auf dem Öl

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
