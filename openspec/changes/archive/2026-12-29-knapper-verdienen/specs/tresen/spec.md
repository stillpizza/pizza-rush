## MODIFIED Requirements

### Requirement: Abkassieren
Das Feld „Abholen“ SHALL die Nummer der Bestellung, bei Belag, Backen und Schnitt nur „passt“ oder „passt nicht“, das Trinkgeld und den ganzen Betrag zeigen. Extras SHALL zum Belag zählen. Hat der Kunde zu lange gewartet, SHALL auch das dort stehen. Zahlt er kein Trinkgeld, SHALL das deutlich zu erkennen sein. Erst wenn der Spieler auf den Knopf mit dem Betrag tippt, SHALL der Kunde zahlen.

#### Scenario: Alles richtig
- **WHEN** alles genau passt und der Kunde 8 $ und 3 $ Trinkgeld zahlt
- **THEN** steht bei Belag, Backen und Schnitt „passt“, beim Trinkgeld „+3 $“ und auf dem Knopf „11 $ kassieren“

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der Pizza 1 Tomate, 2 Käse und 1 Speck liegen
- **THEN** steht beim Belag nur „passt nicht“, ohne die einzelnen Fehler

#### Scenario: Extra passt nicht
- **WHEN** auf der Pizza alle Zutaten stimmen, aber statt Basilikum Rucola liegt
- **THEN** steht beim Belag „passt nicht“, und eine eigene Zeile für Extras gibt es nicht

#### Scenario: Ohne Extra
- **WHEN** kein Extra bestellt ist und trotzdem Basilikum auf der Pizza liegt
- **THEN** steht beim Belag „passt nicht“

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Kross“ wünscht und die Pizza klassisch gebacken ist
- **THEN** steht beim Backen „passt nicht“

#### Scenario: Schnitt passt nicht
- **WHEN** 6 Stücke bestellt sind und die Pizza mit zwei Schnitten oder ganz ohne eingepackt wurde
- **THEN** steht beim Schnitt „passt nicht“

#### Scenario: Zu lange gewartet
- **WHEN** auf einer Pizza mit 2 Tomaten und 1 Käse alles passt und ihr Kunde nach 100 Sekunden nicht mehr zufrieden ist
- **THEN** steht bei der Wartezeit „zu lang“, beim Trinkgeld „+1 $“ und auf dem Knopf „7 $ kassieren“

#### Scenario: Rechtzeitig
- **WHEN** der Kunde beim Abkassieren noch zufrieden ist
- **THEN** fehlt die Zeile „Wartezeit“

#### Scenario: Kein Trinkgeld
- **WHEN** die Pizza drei Fehler hat
- **THEN** steht beim Trinkgeld „0 $“ in Rot

#### Scenario: Kassiert
- **WHEN** der Spieler „11 $ kassieren“ antippt
- **THEN** steigt das Konto um 11 $, der Kunde geht mit dem Karton, und sein Bestellzettel verschwindet

#### Scenario: Mehrere Pizzen
- **WHEN** zwei Pizzen bereitstehen und der Spieler die erste abkassiert
- **THEN** zeigt das Feld die zweite
