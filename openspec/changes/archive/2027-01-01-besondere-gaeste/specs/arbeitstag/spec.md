## MODIFIED Requirements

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
