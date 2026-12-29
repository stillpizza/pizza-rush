## MODIFIED Requirements

### Requirement: Verkauf bringt Geld
Eine abkassierte Pizza SHALL 5 $ plus 1 $ für jede bestellte Portion und jedes bestellte Extra einbringen, abzüglich 2 $ je Fehler, aber nie weniger als 0 $. Ein Fehler ist jede fehlende, falsche oder überzählige Portion, jedes fehlende oder falsche Extra, eine falsche Stückzahl, eine falsche Backstufe und ein Kunde, der nicht mehr zufrieden ist. Dazu SHALL es Trinkgeld geben: 3 $ ohne Fehler, 1 $ bei ein oder zwei Fehlern, sonst keins.

#### Scenario: Perfekt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler sie genau so in der gewünschten Backstufe bei einem zufriedenen Kunden abkassiert
- **THEN** steigt das Konto um 11 $, davon sind 3 $ Trinkgeld

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der abkassierten Pizza 1 Tomate, 2 Käse und 1 Speck liegen, in der falschen Backstufe
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Mit Extra
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 12 $, davon sind 3 $ Trinkgeld

#### Scenario: Zwei Extras
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 13 $, davon sind 3 $ Trinkgeld

#### Scenario: Falsche Backstufe
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und bei einem zufriedenen Kunden nur die Backstufe nicht stimmt
- **THEN** zahlt er 7 $ statt 11 $, davon ist 1 $ Trinkgeld

#### Scenario: Extra vergessen
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden nur das Basilikum fehlt
- **THEN** zahlt er 8 $ statt 12 $, davon ist 1 $ Trinkgeld

#### Scenario: Nicht fertig geschnitten
- **WHEN** 2 Tomaten, 1 Käse und 8 Stücke bestellt sind und einem zufriedenen Kunden nur Schnitte fehlen, egal wie viele
- **THEN** zahlt er 7 $ statt 11 $, davon ist 1 $ Trinkgeld

#### Scenario: Kunde musste warten
- **WHEN** eine sonst perfekte Pizza mit 2 Tomaten und 1 Käse bei einem ungeduldigen und eine bei einem verärgerten Kunden abkassiert wird
- **THEN** zahlt jeder von beiden 7 $ statt 11 $, davon ist 1 $ Trinkgeld

#### Scenario: Zwei Fehler
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und einem zufriedenen Kunden nur das Rucola und die Schnitte fehlen
- **THEN** zahlt er 7 $ statt 13 $, davon ist 1 $ Trinkgeld

#### Scenario: Drei Fehler
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und einem zufriedenen Kunden beide Extras und die Schnitte fehlen
- **THEN** zahlt er 4 $ und kein Trinkgeld

#### Scenario: Zu viele Fehler
- **WHEN** 1 Tomate und 1 Käse bestellt sind und auf der abkassierten Pizza 5 Pilze liegen, in der gewünschten Backstufe und bei einem zufriedenen Kunden
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Gewinn je Fehlerzahl
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, genau diese für zusammen 5 $ mit Boden auf der Pizza liegen und erst nur die Backstufe, dann auch der Schnitt und dann auch die Wartezeit nicht stimmt
- **THEN** bringt die Pizza mit einem Fehler 2 $ Gewinn, mit zweien 0 $ und mit dreien 3 $ Verlust

#### Scenario: Gescheitert
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ändert sich das Konto nicht, und Boden und Zutaten bleiben bezahlt
