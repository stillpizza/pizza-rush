## ADDED Requirements

### Requirement: Bräunung zählt ab Donnerstag
An den Tagen 1.1 bis 1.3 SHALL kein Kunde eine Backstufe wünschen, und am Tresen und auf den Bestellzetteln SHALL keine stehen. Zart, klassisch und kross SHALL dort gleich gut sein: Auf dem Tacho SHALL alle drei grün sein, die Pizza SHALL grün leuchten und die Glocke einmal läuten, sobald sie zart ist, und der Alarm SHALL erst 3 Sekunden vor dem Verbrennen beginnen.

#### Scenario: Gleicher Preis
- **WHEN** am Tag 1.2 drei sonst perfekte Pizzen mit je 2 Tomaten und 1 Käse zart, klassisch und kross bei zufriedenen Kunden abkassiert werden
- **THEN** bringt jede 11 $, davon 3 $ Trinkgeld, und zählt im Tagesabschluss als perfekt

#### Scenario: Herausholen
- **WHEN** der Spieler am Tag 1.1 eine Pizza nach 7, 13 oder 22 Sekunden antippt
- **THEN** erscheint jedes Mal kurz „Genau richtig!“

#### Scenario: Roh und verbrannt
- **WHEN** der Spieler am Tag 1.1 eine Pizza nach 5 Sekunden und eine andere nach 24 Sekunden antippt
- **THEN** backt die erste mit „Noch roh“ weiter, und die zweite wird weggeworfen

#### Scenario: Alarm am Dienstag
- **WHEN** am Tag 1.2 eine Pizza im Ofen liegt
- **THEN** leuchtet sie von Sekunde 6 bis 21 grün, und dann beginnt der Alarm

#### Scenario: Zettel am Mittwoch
- **WHEN** am Tag 1.3 ein Kunde bestellt
- **THEN** zeigen Tresen und Bestellzettel Zutaten, Stücke und Extras, aber keine Backstufe

#### Scenario: Donnerstag
- **WHEN** am Tag 1.4 ein Kunde „Kross“ wünscht und seine Pizza klassisch herauskommt
- **THEN** erscheint kurz „Etwas früh“, und er zahlt 2 $ weniger und nur 1 $ Trinkgeld

## MODIFIED Requirements

### Requirement: Montag zeigt den Grundablauf
Am Tag 1.1 SHALL jeder Kunde eine Pizza in 4 Stücken ohne Extra wünschen. Alle vier Schalen SHALL immer voll sein, und „Mehr Zutaten“ SHALL nicht zu sehen sein. Der nächste Kunde SHALL erst 3 Sekunden nach dem Bezahlen des vorigen kommen.

#### Scenario: Schalen bleiben voll
- **WHEN** der Spieler am Tag 1.1 zwei Tomaten auf die Pizza legt
- **THEN** steht an der Schale mit den Tomaten weiter die 8

#### Scenario: Einer nach dem anderen
- **WHEN** am Tag 1.1 der erste Kunde nach 70 Sekunden bezahlt hat
- **THEN** war bis dahin niemand sonst da, und 3 Sekunden später steht der zweite am Tresen

#### Scenario: Pizza verbrannt
- **WHEN** am Tag 1.1 eine Pizza verbrennt und der Spieler sie wegwirft
- **THEN** wartet derselbe Kunde auf eine neue, und kein weiterer kommt

### Requirement: Wünsche wachsen mit
Ab Tag 1.2 SHALL Kunden 4, 6 oder 8 Stücke wünschen, ab 1.3 auch Extras, so oft wie im endlosen Spiel, und ab 1.4 eine Backstufe: zart, klassisch oder kross.

#### Scenario: Mittwoch
- **WHEN** am Tag 1.3 100 Kunden bestellen würden
- **THEN** wünscht keiner eine Backstufe, es kommen 4, 6 und 8 Stücke vor, und etwa 70 wünschen Basilikum, Rucola oder Parmesan

#### Scenario: Freitag
- **WHEN** am Tag 1.5 100 Kunden bestellen würden
- **THEN** kommen zart, klassisch und kross etwa gleich oft vor

### Requirement: Tempo steigt von Tag zu Tag
Nach dem ersten Kunden SHALL der nächste im Mittel nach 24 Sekunden am Tag 1.2, 20 am 1.3, 15 am 1.5 und 14 am 1.6 kommen, jeder Abstand zufällig bis zu 4 Sekunden kürzer oder länger. Verkaufte Pizzen SHALL das Tempo am Arbeitstag nicht ändern.

#### Scenario: Dienstag
- **WHEN** am Tag 1.2 gerade ein Kunde gekommen ist
- **THEN** kommt der nächste 20 bis 28 Sekunden später

#### Scenario: Samstag
- **WHEN** am Tag 1.6 gerade ein Kunde gekommen ist
- **THEN** kommt der nächste 10 bis 18 Sekunden später

### Requirement: Gäste kommen in Gruppen
Am Tag 1.4 SHALL nach dem ersten Kunden im Mittel alle 34 Sekunden zwei zusammen kommen. Am Tag 1.7 SHALL auf zwei einzelne Kunden zweimal eine Gruppe von drei folgen, mit im Mittel 16 Sekunden Abstand und 29 Sekunden nach der ersten Gruppe. In einer Gruppe SHALL alle 2 Sekunden einer kommen, sonst SHALL jeder Abstand bis zu 4 Sekunden kürzer oder länger sein.

#### Scenario: Feuerwache
- **WHEN** am Tag 1.4 seit dem ersten Kunden 45 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links drei Kunden

#### Scenario: Stoßzeit am Sonntag
- **WHEN** am Tag 1.7 der dritte Kunde kommt
- **THEN** sind 4 Sekunden später auch der vierte und fünfte da, und der sechste kommt erst 25 bis 33 Sekunden nach dem fünften
