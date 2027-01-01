# arbeitstag Specification

## Purpose

Beschreibt, wie ein Arbeitstag in der Story abläuft, wann er endet, wie viele Sterne er bringt und was der Tagesabschluss zeigt.

## Requirements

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

### Requirement: Arbeitstag endet
Der Arbeitstag SHALL enden, wenn jeder Kunde des Tages bezahlt hat oder verpasst ist. Er SHALL auch enden, wenn der Spieler pleite ist, nach derselben Regel wie im endlosen Spiel. Spätestens 2 Sekunden danach SHALL der Tagesabschluss zu sehen sein.

#### Scenario: Letzter Kunde bezahlt
- **WHEN** am Tag 1.5 7 Kunden bezahlt haben und der Spieler die achte Pizza abkassiert
- **THEN** ist der Betrag kurz am Tresen zu sehen, danach erscheint der Tagesabschluss

#### Scenario: Mit verpassten Kunden
- **WHEN** am Tag 1.5 2 Kunden verpasst sind und der Spieler den sechsten der übrigen abkassiert
- **THEN** erscheint der Tagesabschluss

#### Scenario: Letzte Pizza verbrannt
- **WHEN** am Tag 1.5 7 Kunden bezahlt haben und der Spieler die Pizza des achten verbrannt wegwirft
- **THEN** geht der Tag weiter, bis der achte Kunde eine neue Pizza bekommen und bezahlt hat

#### Scenario: Pleite
- **WHEN** nach 3 bezahlten Pizzen das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheint der Tagesabschluss mit „Nicht geschafft“ und ohne Stern

#### Scenario: Musik und Klang
- **WHEN** der Tagesabschluss erscheint
- **THEN** ist einmal der Schlussklang zu hören, und die Musik ist nach höchstens einer Sekunde verstummt

### Requirement: Sterne nach Gewinn
Der Gewinn SHALL das Konto am Ende des Tages abzüglich der 20 $ vom Anfang sein. Für einen, zwei und drei Sterne SHALL er mindestens 8, 14 und 20 $ betragen bei 4 Kunden, 10, 18 und 25 $ bei 5, 12, 21 und 30 $ bei 6, 14, 25 und 35 $ bei 7, 16, 31 und 46 $ bei 8 und 20, 40 und 60 $ bei 10 Kunden. Darunter SHALL der Tag nicht geschafft sein.

#### Scenario: Alles perfekt
- **WHEN** am Tag 1.5 alle 8 Pizzen ohne Fehler verkauft sind und nichts verbrannt ist
- **THEN** beträgt der Gewinn 54 $, davon 6 $ zusätzliches Trinkgeld der beiden eiligen Kunden, und es gibt drei Sterne

#### Scenario: Grenzen
- **WHEN** der Tag 1.5 mit 15, 16, 30, 31, 45 und 46 $ Gewinn endet
- **THEN** gibt es dafür 0, 1, 1, 2, 2 und 3 Sterne

#### Scenario: Verpasste Kunden kosten Sterne
- **WHEN** am Tag 1.5 alle verkauften Pizzen perfekt sind und einmal 1 Kunde und einmal 2 Kunden ohne Eile verpasst wurden
- **THEN** beträgt der Gewinn 48 $ mit drei Sternen und 42 $ mit zwei Sternen

#### Scenario: Zwei kleine Fehler
- **WHEN** am Tag 1.5 6 Pizzen perfekt sind und bei zwei Kunden ohne Eile nur die Backstufe nicht stimmt
- **THEN** beträgt der Gewinn 46 $, und es gibt drei Sterne

### Requirement: Tagesabschluss zeigt die Summen
Der Tagesabschluss SHALL ein Kassenbon sein, der von oben hereinläuft. Er SHALL zeigen: Nummer und Wochentag, Dauer in Minuten, perfekte Pizzen, Pizzen mit Fehlern, verbrannte Pizzen, verpasste Kunden, Einnahmen mit dem Anteil Trinkgeld, Ausgaben, groß den Gewinn und drei Sterne, die erreichten golden. Fehlt noch ein Stern, SHALL dort stehen, wie viel Gewinn der nächste braucht. Einzelne Bestellungen SHALL er nicht auflisten.

#### Scenario: Zwei Sterne
- **WHEN** am Tag 1.5 5 Pizzen perfekt und 2 mit Fehlern verkauft sind, 1 Kunde verpasst und 1 Pizza verbrannt ist und der Spieler 74 $ eingenommen, davon 17 $ Trinkgeld, und 45 $ ausgegeben hat
- **THEN** stehen genau diese Zahlen da, dazu „Tag 1.5 · Freitag“, „29 $“ Gewinn, ein goldener Stern, der Stempel „Geschafft!“ und „Noch 2 $ bis zum zweiten Stern“

#### Scenario: Drei Sterne
- **WHEN** der Tag 1.5 mit 47 $ Gewinn endet
- **THEN** steht auf dem Stempel „Voller Erfolg!“, und kein Hinweis auf einen weiteren Stern

#### Scenario: Verlust
- **WHEN** der Tag mit 19 $ Verlust endet
- **THEN** steht beim Gewinn „−19 $“ in Rot, kein Stern ist golden, und auf dem roten Stempel steht „Nicht geschafft“

### Requirement: Nach dem Arbeitstag
Der Tagesabschluss SHALL die Knöpfe „Noch einmal“ und „Zur Karte“ zeigen. In der ersten Sekunde SHALL er auf nichts reagieren.

#### Scenario: Noch einmal
- **WHEN** der Spieler „Noch einmal“ antippt
- **THEN** beginnt derselbe Tag ohne Fahrt von vorn, mit 20 $, leerem Ofen und ohne Bestellzettel

#### Scenario: Zur Startseite
- **WHEN** der Spieler „Zur Karte“ und dort den Pfeil oben links antippt
- **THEN** ist der Startbildschirm zu sehen

#### Scenario: Zur Karte
- **WHEN** der Spieler den Tag 1.1 mit zwei Sternen beendet und „Zur Karte“ antippt
- **THEN** ist die Karte zu sehen, 1.1 hat zwei Sterne, und 1.2 ist offen

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde auf „Noch einmal“ oder später neben die Knöpfe tippt
- **THEN** bleibt der Tagesabschluss stehen

#### Scenario: Keine Pause
- **WHEN** der Tagesabschluss zu sehen ist und der Spieler Esc drückt oder die App wechselt und zurückkommt
- **THEN** ist kein Pause-Menü zu sehen

### Requirement: Sterne und Stempel landen nacheinander
Ist der Bon da, SHALL erst ein goldener Stern nach dem anderen und dann der Stempel mit dem Ergebnis auf dem Papier landen. Spätestens 1,5 Sekunden nach dem Erscheinen SHALL alles zu sehen sein. Für das Endergebnis SHALL das keinen Unterschied machen.

#### Scenario: Schnell weiter
- **WHEN** der Spieler 1 Sekunde nach dem Erscheinen „Zur Karte“ antippt, während der Stempel noch landet
- **THEN** ist die Karte mit allen erreichten Sternen zu sehen

#### Scenario: Bewegung reduziert
- **WHEN** am Gerät „Bewegung reduzieren“ eingestellt ist und ein Tag oder ein endloses Spiel endet
- **THEN** sind Bon, Sterne und Stempel sofort ganz zu sehen
