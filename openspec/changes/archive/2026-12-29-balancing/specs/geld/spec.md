## MODIFIED Requirements

### Requirement: Verkauf bringt Geld
Eine abkassierte Pizza SHALL 4 $ plus 2 $ für jede bestellte Portion und jedes bestellte Extra einbringen, abzüglich 3 $ je Fehler, aber nie weniger als 0 $. Ein Fehler ist jede fehlende, falsche oder überzählige Portion, jedes fehlende oder falsche Extra, eine falsche Stückzahl, eine falsche Backstufe und ein Kunde, der nicht mehr zufrieden ist. Dazu SHALL es Trinkgeld geben: 3 $ ohne Fehler, 1 $ bei ein oder zwei Fehlern, sonst keins.

#### Scenario: Perfekt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler sie genau so in der gewünschten Backstufe bei einem zufriedenen Kunden abkassiert
- **THEN** steigt das Konto um 13 $, davon sind 3 $ Trinkgeld

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der abkassierten Pizza 1 Tomate, 2 Käse und 1 Speck liegen, in der falschen Backstufe
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Zu viele Fehler
- **WHEN** 1 Tomate und 1 Käse bestellt sind und auf der abkassierten Pizza 5 Pilze liegen, in der gewünschten Backstufe und bei einem zufriedenen Kunden
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Falsche Backstufe
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und bei einem zufriedenen Kunden nur die Backstufe nicht stimmt
- **THEN** zahlt er 8 $ statt 13 $, davon ist 1 $ Trinkgeld

#### Scenario: Zwei Fehler
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden nur das Basilikum und die Schnitte fehlen
- **THEN** zahlt er 7 $, davon ist 1 $ Trinkgeld

#### Scenario: Drei Fehler
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden das Basilikum, die Schnitte und 1 Tomate fehlen
- **THEN** zahlt er 3 $ und kein Trinkgeld

#### Scenario: Kunde musste warten
- **WHEN** eine sonst perfekte Pizza mit 2 Tomaten und 1 Käse bei einem ungeduldigen und eine bei einem verärgerten Kunden abkassiert wird
- **THEN** zahlt jeder von beiden 8 $ statt 13 $, davon ist 1 $ Trinkgeld

#### Scenario: Gescheitert
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ändert sich das Konto nicht, und Boden und Zutaten bleiben bezahlt

#### Scenario: Mit Extra
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 15 $, davon sind 3 $ Trinkgeld

#### Scenario: Extra vergessen
- **WHEN** nur das bestellte Basilikum fehlt
- **THEN** zahlt der zufriedene Kunde 10 $ statt 15 $, davon ist 1 $ Trinkgeld

#### Scenario: Nicht fertig geschnitten
- **WHEN** 8 Stücke bestellt sind und nur Schnitte fehlen, egal wie viele
- **THEN** zahlt der zufriedene Kunde 5 $ weniger als für die perfekte Pizza

#### Scenario: Zwei Extras
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 17 $, davon sind 3 $ Trinkgeld
