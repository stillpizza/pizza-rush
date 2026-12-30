# woche-1 Specification

## Purpose

Beschreibt, was jeder Tag der ersten Woche neu einführt, was seine Gäste besonders macht und wie die Woche schwerer wird.

## Requirements

### Requirement: Zutaten und Extras kommen nach und nach
Am Arbeitstag SHALL es nur geben, was an diesem Tag oder davor dazukam: in Bestellungen, in den Schalen, beim Schneiden und bei den Extras. Neu SHALL sein: am 1.1 Tomate, Käse, Salami und Pilz, am 1.2 Zwiebel, Paprika und Speck, am 1.3 Basilikum, Rucola und Parmesan, am 1.4 Mais und Oliven, am 1.5 Chiliöl, Knoblauchöl, Chiliflocken und Oregano, am 1.6 Brokkoli und Aubergine, am 1.7 Mozzarella.

#### Scenario: Dienstag
- **WHEN** am Tag 1.2 100 Kunden bestellen würden
- **THEN** kommen genau sieben Zutaten vor: Tomate, Käse, Salami, Pilz, Zwiebel, Paprika und Speck, und kein Extra

#### Scenario: Falsches in den Schalen
- **WHEN** der Spieler am Tag 1.4 eine Pizza belegt
- **THEN** stehen in den vier Schalen nur Zutaten, die es bis dahin gibt, also weder Brokkoli noch Aubergine noch Mozzarella

#### Scenario: Sonntag
- **WHEN** am Tag 1.7 100 Kunden bestellen würden
- **THEN** kommt jede der zwölf Zutaten und jedes der sieben Extras vor

#### Scenario: Endloses Spiel
- **WHEN** der Spieler das endlose Spiel beginnt
- **THEN** gibt es von Anfang an alle zwölf Zutaten und alle sieben Extras

### Requirement: Montag zeigt den Grundablauf
Am Tag 1.1 SHALL jeder Kunde eine klassisch gebackene Pizza in 4 Stücken ohne Extra wünschen. Alle vier Schalen SHALL immer voll sein, und „Mehr Zutaten“ SHALL nicht zu sehen sein. Der nächste Kunde SHALL erst 3 Sekunden nach dem Bezahlen des vorigen kommen.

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
Ab Tag 1.2 SHALL Kunden 4, 6 oder 8 Stücke wünschen, ab 1.3 auch Extras, so oft wie im endlosen Spiel. Bis 1.3 SHALL jeder klassisch wünschen, ab 1.4 zart, klassisch oder kross.

#### Scenario: Mittwoch
- **WHEN** am Tag 1.3 100 Kunden bestellen würden
- **THEN** wünschen alle klassisch, es kommen 4, 6 und 8 Stücke vor, und etwa 70 wünschen Basilikum, Rucola oder Parmesan

#### Scenario: Freitag
- **WHEN** am Tag 1.5 100 Kunden bestellen würden
- **THEN** kommen zart, klassisch und kross etwa gleich oft vor

### Requirement: Neues gleich beim ersten Kunden
Ab Tag 1.2 SHALL der erste Kunde des Tages mindestens eine neue Zutat oder ein neues Extra bestellen, am 1.4 dazu eine krosse Pizza.

#### Scenario: Erster Kunde am Dienstag
- **WHEN** der Tag 1.2 100-mal beginnt
- **THEN** bestellt der erste Kunde jedes Mal Zwiebel, Paprika oder Speck

#### Scenario: Erster Kunde am Donnerstag
- **WHEN** der Tag 1.4 beginnt
- **THEN** bestellt der erste Kunde Mais oder Oliven und wünscht die Pizza kross

#### Scenario: Erster Kunde am Freitag
- **WHEN** der Tag 1.5 beginnt
- **THEN** wünscht der erste Kunde Chiliöl, Knoblauchöl, Chiliflocken oder Oregano

### Requirement: Vorrat am Morgen
Der Tag 1.2 SHALL mit je 1 Portion Tomate, Käse, Salami und Pilz beginnen, Zwiebel, Paprika und Speck SHALL fehlen. Ab 1.3 SHALL jeder Tag mit 3 Portionen jeder Zutat beginnen, die es gibt.

#### Scenario: Erst schneiden
- **WHEN** der Spieler am Tag 1.2 die erste Pizza belegt
- **THEN** ist mindestens eine bestellte Schale leer, und „Mehr Zutaten“ ist gelb

#### Scenario: Neue Zutat am Donnerstag
- **WHEN** der Tag 1.4 beginnt
- **THEN** sind von Mais und Oliven je 3 Portionen vorrätig

### Requirement: Besondere Gäste
Am Tag 1.3 SHALL etwa 8 von 10 Kunden weder Salami noch Speck bestellen. Am Tag 1.4 SHALL etwa 6 von 10 die Pizza kross wünschen, die übrigen etwa gleich oft zart und klassisch.

#### Scenario: Skatepark
- **WHEN** am Tag 1.3 1000 Kunden bestellen würden
- **THEN** sind 750 bis 850 Bestellungen ohne Salami und Speck

#### Scenario: Feuerwache
- **WHEN** am Tag 1.4 1000 Kunden bestellen würden
- **THEN** wünschen 550 bis 650 kross

### Requirement: Tempo steigt von Tag zu Tag
Nach dem ersten Kunden SHALL der nächste im Mittel nach 30 Sekunden am Tag 1.2, 27 am 1.3, 22 am 1.5 und 20 am 1.6 kommen, jeder Abstand zufällig bis zu 4 Sekunden kürzer oder länger. Verkaufte Pizzen SHALL das Tempo am Arbeitstag nicht ändern.

#### Scenario: Dienstag
- **WHEN** am Tag 1.2 gerade ein Kunde gekommen ist
- **THEN** kommt der nächste 26 bis 34 Sekunden später

#### Scenario: Samstag
- **WHEN** am Tag 1.6 gerade ein Kunde gekommen ist
- **THEN** kommt der nächste 16 bis 24 Sekunden später

### Requirement: Gäste kommen in Gruppen
Am Tag 1.4 SHALL nach dem ersten Kunden im Mittel alle 48 Sekunden zwei zusammen kommen. Am Tag 1.7 SHALL auf zwei einzelne Kunden zweimal eine Gruppe von drei folgen, mit im Mittel 28 Sekunden Abstand und 56 Sekunden nach der ersten Gruppe. In einer Gruppe SHALL alle 2 Sekunden einer kommen, sonst SHALL jeder Abstand bis zu 4 Sekunden kürzer oder länger sein.

#### Scenario: Feuerwache
- **WHEN** am Tag 1.4 seit dem ersten Kunden 55 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links drei Kunden

#### Scenario: Stoßzeit am Sonntag
- **WHEN** am Tag 1.7 der dritte Kunde kommt
- **THEN** sind 4 Sekunden später auch der vierte und fünfte da, und der sechste kommt erst 52 bis 60 Sekunden nach dem fünften
