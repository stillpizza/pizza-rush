## MODIFIED Requirements

### Requirement: Arbeitstag spielen
„Losfahren“ SHALL den gewählten Arbeitstag beginnen, mit 20 $ und einem Kunden am Tresen. Von Montag bis Sonntag SHALL es 4, 5, 6, 7, 8, 8 und 10 Kunden geben. Wie viele noch kommen, SHALL nirgends stehen.

#### Scenario: Tag beginnt
- **WHEN** der Spieler auf einer Tageskarte „Losfahren“ antippt und der Food Truck angekommen ist
- **THEN** ist der Tresen mit einem Kunden zu sehen, das Konto zeigt 20 $, und es hängt kein Bestellzettel

#### Scenario: Nach dem letzten Kunden
- **WHEN** am Tag 1.1 der vierte Kunde bestellt hat und 60 Sekunden vergehen
- **THEN** kommt niemand mehr, und im Feld „Bestellen“ steht „Gerade niemand da“

### Requirement: Kunden verpassen
Stehen links schon vier Kunden, wenn an einem Arbeitstag der nächste kommt, SHALL dieser gleich weitergehen und verpasst sein. Er SHALL zu den Kunden des Tages zählen und nicht wiederkommen.

#### Scenario: Schlange voll
- **WHEN** der Spieler am Tag 1.5 mit seinen 8 Kunden 4 Minuten lang keine Bestellung annimmt
- **THEN** stehen links vier Kunden, die anderen vier sind verpasst, und es kommt niemand mehr

#### Scenario: Platz in der Schlange
- **WHEN** links vier Kunden stehen und der Spieler eine Bestellung annimmt, bevor der nächste kommt
- **THEN** stellt sich der nächste an und ist nicht verpasst

### Requirement: Sterne nach Gewinn
Der Gewinn SHALL das Konto am Ende des Tages abzüglich der 20 $ vom Anfang sein. Für einen, zwei und drei Sterne SHALL er mindestens 8, 14 und 20 $ betragen bei 4 Kunden, 10, 18 und 25 $ bei 5, 12, 21 und 30 $ bei 6, 14, 25 und 35 $ bei 7, 16, 28 und 40 $ bei 8 und 20, 35 und 50 $ bei 10 Kunden. Darunter SHALL der Tag nicht geschafft sein.

#### Scenario: Alles perfekt
- **WHEN** am Tag 1.5 alle 8 Pizzen ohne Fehler verkauft sind und nichts verbrannt ist
- **THEN** beträgt der Gewinn 48 $, und es gibt drei Sterne

#### Scenario: Grenzen
- **WHEN** der Tag 1.5 mit 15, 16, 27, 28, 39 und 40 $ Gewinn endet
- **THEN** gibt es dafür 0, 1, 1, 2, 2 und 3 Sterne

#### Scenario: Verpasste Kunden kosten Sterne
- **WHEN** am Tag 1.5 alle verkauften Pizzen perfekt sind und einmal 1 Kunde und einmal 2 Kunden verpasst wurden
- **THEN** beträgt der Gewinn 42 $ mit drei Sternen und 36 $ mit zwei Sternen

#### Scenario: Zwei kleine Fehler
- **WHEN** am Tag 1.5 6 Pizzen perfekt sind und bei zweien nur die Backstufe nicht stimmt
- **THEN** beträgt der Gewinn 40 $, und es gibt drei Sterne
