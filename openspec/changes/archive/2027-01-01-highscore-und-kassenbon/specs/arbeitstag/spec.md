## MODIFIED Requirements

### Requirement: Tagesabschluss zeigt die Summen
Der Tagesabschluss SHALL ein Kassenbon sein, der von oben hereinläuft. Er SHALL zeigen: Nummer und Wochentag, perfekte Pizzen, Pizzen mit Fehlern, verbrannte Pizzen, verpasste Kunden, Einnahmen mit dem Anteil Trinkgeld, Ausgaben, groß den Gewinn und drei Sterne, die erreichten golden. Fehlt noch ein Stern, SHALL dort stehen, wie viel Gewinn der nächste braucht. Einzelne Bestellungen SHALL er nicht auflisten.

#### Scenario: Zwei Sterne
- **WHEN** am Tag 1.5 5 Pizzen perfekt und 2 mit Fehlern verkauft sind, 1 Kunde verpasst und 1 Pizza verbrannt ist und der Spieler 74 $ eingenommen, davon 17 $ Trinkgeld, und 45 $ ausgegeben hat
- **THEN** stehen genau diese Zahlen da, dazu „Tag 1.5 · Freitag“, „29 $“ Gewinn, zwei goldene Sterne, der Stempel „Geschafft!“ und „Noch 11 $ bis zum dritten Stern“

#### Scenario: Drei Sterne
- **WHEN** der Tag 1.5 mit 44 $ Gewinn endet
- **THEN** steht auf dem Stempel „Voller Erfolg!“, und kein Hinweis auf einen weiteren Stern

#### Scenario: Verlust
- **WHEN** der Tag mit 19 $ Verlust endet
- **THEN** steht beim Gewinn „−19 $“ in Rot, kein Stern ist golden, und auf dem roten Stempel steht „Nicht geschafft“

## ADDED Requirements

### Requirement: Sterne und Stempel landen nacheinander
Ist der Bon da, SHALL erst ein goldener Stern nach dem anderen und dann der Stempel mit dem Ergebnis auf dem Papier landen. Spätestens 1,5 Sekunden nach dem Erscheinen SHALL alles zu sehen sein. Für das Endergebnis SHALL das keinen Unterschied machen.

#### Scenario: Schnell weiter
- **WHEN** der Spieler 1 Sekunde nach dem Erscheinen „Zur Karte“ antippt, während der Stempel noch landet
- **THEN** ist die Karte mit allen erreichten Sternen zu sehen

#### Scenario: Bewegung reduziert
- **WHEN** am Gerät „Bewegung reduzieren“ eingestellt ist und ein Tag oder ein endloses Spiel endet
- **THEN** sind Bon, Sterne und Stempel sofort ganz zu sehen
