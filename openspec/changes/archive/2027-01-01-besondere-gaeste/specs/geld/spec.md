## ADDED Requirements

### Requirement: Besondere Gäste zahlen anders
Wer es eilig hat, SHALL doppelt so viel Trinkgeld geben wie andere. Die Restaurantkritik SHALL für eine Pizza ohne Fehler 20 $ Trinkgeld geben und bei jedem Fehler gar nichts zahlen. Der Preis und was als Fehler gilt, SHALL bei beiden wie bei allen sein.

#### Scenario: Eiliger Kunde
- **WHEN** ein zufriedener eiliger Kunde 2 Tomaten und 1 Käse bestellt hat und einmal alles passt, einmal nur die Backstufe nicht
- **THEN** zahlt er 14 $, davon 6 $ Trinkgeld, und 8 $, davon 2 $ Trinkgeld

#### Scenario: Restaurantkritik zufrieden
- **WHEN** die Restaurantkritik 2 Tomaten und 1 Käse bestellt hat und alles passt
- **THEN** zahlt sie 28 $, davon 20 $ Trinkgeld

#### Scenario: Restaurantkritik unzufrieden
- **WHEN** der Restaurantkritik nur ein Schnitt fehlt oder sie schon 90 Sekunden gewartet hat
- **THEN** zahlt sie nichts, und auf der Rechnung steht, was nicht stimmt
