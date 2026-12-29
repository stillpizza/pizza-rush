## MODIFIED Requirements

### Requirement: Verkauf bringt Geld
Eine abkassierte Pizza SHALL 4 $ plus 2 $ für jede bestellte Portion und jedes bestellte Extra einbringen, abzüglich 3 $ je Fehler, aber nie weniger als 0 $. Ein Fehler ist jede fehlende, falsche oder überzählige Portion, jedes fehlende oder falsche Extra und einmal eine falsche Stückzahl. Ist die Backstufe getroffen und sind es höchstens zwei Fehler, SHALL ein zufriedener Kunde 3 $ Trinkgeld geben, ein ungeduldiger 1 $ und ein verärgerter keins.

#### Scenario: Perfekt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler sie genau so in der gewünschten Backstufe bei einem zufriedenen Kunden abkassiert
- **THEN** steigt das Konto um 13 $, davon sind 3 $ Trinkgeld

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der abkassierten Pizza 1 Tomate, 2 Käse und 1 Speck liegen, in der falschen Backstufe
- **THEN** steigt das Konto um 1 $, und es gibt kein Trinkgeld

#### Scenario: Zu viele Fehler
- **WHEN** 1 Tomate und 1 Käse bestellt sind und auf der abkassierten Pizza 5 Pilze liegen, in der gewünschten Backstufe und bei einem zufriedenen Kunden
- **THEN** zahlt der Kunde nichts, auch kein Trinkgeld

#### Scenario: Zwei Fehler
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden nur das Basilikum und die Schnitte fehlen
- **THEN** zahlt er 9 $, davon sind 3 $ Trinkgeld

#### Scenario: Drei Fehler
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und einem zufriedenen Kunden das Basilikum, die Schnitte und 1 Tomate fehlen
- **THEN** zahlt er 3 $ und trotz richtiger Backstufe kein Trinkgeld

#### Scenario: Kunde musste warten
- **WHEN** eine perfekte Pizza für 10 $ bei einem ungeduldigen und eine bei einem verärgerten Kunden abkassiert wird
- **THEN** zahlt der ungeduldige 11 $ und der verärgerte 10 $

#### Scenario: Gescheitert
- **WHEN** der Spieler eine verbrannte Pizza wegwirft
- **THEN** ändert sich das Konto nicht, und Boden und Zutaten bleiben bezahlt

#### Scenario: Mit Extra
- **WHEN** 2 Tomaten, 1 Käse und Basilikum bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 15 $, davon sind 3 $ Trinkgeld

#### Scenario: Extra vergessen
- **WHEN** nur das bestellte Basilikum fehlt
- **THEN** zahlt der zufriedene Kunde 12 $ statt 15 $

#### Scenario: Nicht fertig geschnitten
- **WHEN** 8 Stücke bestellt sind und nur Schnitte fehlen, egal wie viele
- **THEN** zahlt der Kunde 3 $ weniger als für die fertig geschnittene Pizza

#### Scenario: Zwei Extras
- **WHEN** 2 Tomaten, 1 Käse, Rucola und Knoblauchöl bestellt sind und alles bei einem zufriedenen Kunden genau passt
- **THEN** steigt das Konto um 17 $, davon sind 3 $ Trinkgeld
