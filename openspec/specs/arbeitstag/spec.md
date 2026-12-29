# arbeitstag Specification

## Purpose

Beschreibt, wie ein Arbeitstag in der Story abläuft, wann er endet, wie viele Sterne er bringt und was der Tagesabschluss zeigt.

## Requirements

### Requirement: Arbeitstag spielen
„Story“ SHALL einen Arbeitstag beginnen. Er SHALL mit 20 $ und einem Kunden am Tresen beginnen, und es SHALL genau 8 Kunden geben, im selben Tempo wie im endlosen Spiel. Wie viele noch kommen, SHALL nirgends stehen.

#### Scenario: Tag beginnt
- **WHEN** der Spieler auf dem Startbildschirm „Story“ antippt
- **THEN** ist der Tresen mit einem Kunden zu sehen, das Konto zeigt 20 $, und es hängt kein Bestellzettel

#### Scenario: Nach dem letzten Kunden
- **WHEN** der achte Kunde bestellt hat und 60 Sekunden vergehen
- **THEN** kommt niemand mehr, und im Feld „Bestellen“ steht „Gerade niemand da“

### Requirement: Kunden verpassen
Stehen links schon vier Kunden, wenn an einem Arbeitstag der nächste kommt, SHALL dieser gleich weitergehen und verpasst sein. Er SHALL zu den 8 Kunden des Tages zählen und nicht wiederkommen.

#### Scenario: Schlange voll
- **WHEN** der Spieler 3 Minuten lang keine Bestellung annimmt
- **THEN** stehen links vier Kunden, die anderen vier sind verpasst, und es kommt niemand mehr

#### Scenario: Platz in der Schlange
- **WHEN** links vier Kunden stehen und der Spieler eine Bestellung annimmt, bevor der nächste kommt
- **THEN** stellt sich der nächste an und ist nicht verpasst

### Requirement: Arbeitstag endet
Der Arbeitstag SHALL enden, wenn jeder der 8 Kunden bezahlt hat oder verpasst ist. Er SHALL auch enden, wenn der Spieler pleite ist, nach derselben Regel wie im endlosen Spiel. Spätestens 2 Sekunden danach SHALL der Tagesabschluss zu sehen sein.

#### Scenario: Letzter Kunde bezahlt
- **WHEN** 7 Kunden bezahlt haben und der Spieler die achte Pizza abkassiert
- **THEN** ist der Betrag kurz am Tresen zu sehen, danach erscheint der Tagesabschluss

#### Scenario: Mit verpassten Kunden
- **WHEN** 2 Kunden verpasst sind und der Spieler den sechsten der übrigen abkassiert
- **THEN** erscheint der Tagesabschluss

#### Scenario: Letzte Pizza verbrannt
- **WHEN** 7 Kunden bezahlt haben und der Spieler die Pizza des achten verbrannt wegwirft
- **THEN** geht der Tag weiter, bis der achte Kunde eine neue Pizza bekommen und bezahlt hat

#### Scenario: Pleite
- **WHEN** nach 3 bezahlten Pizzen das Konto 1 $ zeigt und der Spieler die letzte Pizza verbrannt wegwirft
- **THEN** erscheint der Tagesabschluss mit „Nicht geschafft“ und ohne Stern

#### Scenario: Musik und Klang
- **WHEN** der Tagesabschluss erscheint
- **THEN** ist einmal der Schlussklang zu hören, und die Musik ist nach höchstens einer Sekunde verstummt

### Requirement: Sterne nach Gewinn
Der Gewinn SHALL das Konto am Ende des Tages abzüglich der 20 $ vom Anfang sein. Ab 16 $ SHALL es einen Stern geben, ab 28 $ zwei und ab 40 $ drei. Darunter SHALL der Tag nicht geschafft sein.

#### Scenario: Alles perfekt
- **WHEN** alle 8 Pizzen ohne Fehler verkauft sind und nichts verbrannt ist
- **THEN** beträgt der Gewinn 48 $, und es gibt drei Sterne

#### Scenario: Grenzen
- **WHEN** Tage mit 15, 16, 27, 28, 39 und 40 $ Gewinn enden
- **THEN** gibt es dafür 0, 1, 1, 2, 2 und 3 Sterne

#### Scenario: Verpasste Kunden kosten Sterne
- **WHEN** alle verkauften Pizzen perfekt sind und einmal 1 Kunde und einmal 2 Kunden verpasst wurden
- **THEN** beträgt der Gewinn 42 $ mit drei Sternen und 36 $ mit zwei Sternen

#### Scenario: Zwei kleine Fehler
- **WHEN** 6 Pizzen perfekt sind und bei zweien nur die Backstufe nicht stimmt
- **THEN** beträgt der Gewinn 40 $, und es gibt drei Sterne

### Requirement: Tagesabschluss zeigt die Summen
Der Tagesabschluss SHALL drei Sterne zeigen, die erreichten golden, und darüber „Nicht geschafft“, „Geschafft!“ oder mit drei Sternen „Voller Erfolg!“. Darunter SHALL stehen: Bestellungen, davon perfekt, mit Fehlern und verpasst, verbrannte Pizzen, Einnahmen mit dem Anteil Trinkgeld, Ausgaben und Gewinn. Fehlt noch ein Stern, SHALL dort stehen, wie viel Gewinn der nächste braucht. Einzelne Bestellungen SHALL er nicht auflisten.

#### Scenario: Zwei Sterne
- **WHEN** 5 Pizzen perfekt und 2 mit Fehlern verkauft sind, 1 Kunde verpasst und 1 Pizza verbrannt ist und der Spieler 74 $ eingenommen, davon 17 $ Trinkgeld, und 45 $ ausgegeben hat
- **THEN** stehen genau diese Zahlen da, dazu 8 Bestellungen, „29 $“ Gewinn, zwei goldene Sterne, „Geschafft!“ und „Noch 11 $ bis zum dritten Stern“

#### Scenario: Drei Sterne
- **WHEN** der Tag mit 44 $ Gewinn endet
- **THEN** steht dort „Voller Erfolg!“, und kein Hinweis auf einen weiteren Stern

#### Scenario: Verlust
- **WHEN** der Tag mit 19 $ Verlust endet
- **THEN** steht beim Gewinn „−19 $“ in Rot, und kein Stern ist golden

### Requirement: Nach dem Arbeitstag
Der Tagesabschluss SHALL die Knöpfe „Noch einmal“ und „Zur Startseite“ zeigen. In der ersten Sekunde SHALL er auf nichts reagieren.

#### Scenario: Noch einmal
- **WHEN** der Spieler „Noch einmal“ antippt
- **THEN** beginnt ein neuer Arbeitstag mit 20 $, leerem Ofen und ohne Bestellzettel

#### Scenario: Zur Startseite
- **WHEN** der Spieler „Zur Startseite“ antippt
- **THEN** ist der Startbildschirm zu sehen

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde auf „Noch einmal“ oder später neben die Knöpfe tippt
- **THEN** bleibt der Tagesabschluss stehen

#### Scenario: Keine Pause
- **WHEN** der Tagesabschluss zu sehen ist und der Spieler Esc drückt oder die App wechselt und zurückkommt
- **THEN** ist kein Pause-Menü zu sehen
