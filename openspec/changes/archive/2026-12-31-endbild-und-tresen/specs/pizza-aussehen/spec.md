# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Vom Ofen zu Fertig
- **WHEN** der Spieler eine Pizza herausholt und zur Station Anrichten wechselt
- **THEN** liegen dieselben Stücke an denselben Stellen, und der Käse ist gleich verlaufen
