## MODIFIED Requirements

### Requirement: Kunden stellen sich an
Zu Spielbeginn SHALL ein Kunde am Tresen stehen und nach 10 Sekunden der nächste kommen. Danach SHALL im Mittel alle 22 Sekunden einer kommen, mit jeder verkauften Pizza 0,15 Sekunden schneller, bis es nach 20 Pizzen 19 Sekunden sind. Jeder Abstand SHALL zufällig bis zu 4 Sekunden kürzer oder länger sein. Neue Kunden SHALL sich links anstellen, höchstens vier zugleich.

#### Scenario: Die ersten Kunden
- **WHEN** seit Spielbeginn 11 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links zwei Kunden

#### Scenario: Anfangstempo
- **WHEN** noch keine Pizza verkauft ist und gerade der zweite Kunde gekommen ist
- **THEN** kommt der dritte 18 bis 26 Sekunden später

#### Scenario: Das Tempo steigt
- **WHEN** 10 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 16,5 bis 24,5 Sekunden

#### Scenario: Höchstes Tempo
- **WHEN** 20 oder 40 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 15 bis 23 Sekunden

#### Scenario: Neues Spiel
- **WHEN** nach einem Spiel mit 20 verkauften Pizzen ein neues beginnt
- **THEN** kommen die Kunden wieder im Anfangstempo

#### Scenario: Volle Schlange
- **WHEN** links vier Kunden stehen und der nächste kommen würde
- **THEN** kommt keiner dazu

#### Scenario: Niemand geht
- **WHEN** ein Kunde 5 Minuten gewartet hat
- **THEN** steht er immer noch da

### Requirement: Abkassieren
Das Feld „Abholen“ SHALL die Nummer der Bestellung, fehlende, falsche und überzählige Zutaten, das Ergebnis bei Backen, Schnitt und Extra, das Trinkgeld und den ganzen Betrag zeigen. Hat der Kunde zu lange gewartet, SHALL auch das dort stehen. Zahlt er kein Trinkgeld, SHALL das deutlich zu erkennen sein. Erst wenn der Spieler auf den Knopf mit dem Betrag tippt, SHALL der Kunde zahlen.

#### Scenario: Alles richtig
- **WHEN** kein Extra bestellt ist, alles genau passt und der Kunde 10 $ und 3 $ Trinkgeld zahlt
- **THEN** steht bei Belag, Backen und Schnitt „passt“, beim Trinkgeld „+3 $“ und auf dem Knopf „13 $ kassieren“

#### Scenario: Mit Fehlern
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und auf der Pizza 1 Tomate, 2 Käse und 1 Speck liegen
- **THEN** zeigt das Feld beim Belag: 1 Tomate fehlt, 1 Käse zu viel, 1 Speck falsch

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Kross“ wünscht und die Pizza klassisch gebacken ist
- **THEN** steht beim Backen „Klassisch statt Kross“

#### Scenario: Kassiert
- **WHEN** der Spieler „13 $ kassieren“ antippt
- **THEN** steigt das Konto um 13 $, der Kunde geht mit dem Karton, und sein Bestellzettel verschwindet

#### Scenario: Mehrere Pizzen
- **WHEN** zwei Pizzen bereitstehen und der Spieler die erste abkassiert
- **THEN** zeigt das Feld die zweite

#### Scenario: Extra passt nicht
- **WHEN** Basilikum bestellt ist und Rucola auf der Pizza liegt
- **THEN** steht beim Extra „Basilikum fehlt“ und „Rucola falsch“

#### Scenario: Schnitt passt nicht
- **WHEN** 6 Stücke bestellt sind und die Pizza mit zwei Schnitten oder ganz ohne eingepackt wurde
- **THEN** steht beim Schnitt „4 statt 6 Stück“ oder „Nicht geschnitten“

#### Scenario: Ohne Extra
- **WHEN** kein Extra bestellt ist und keines auf der Pizza liegt
- **THEN** fehlt die Zeile „Extra“

#### Scenario: Zu lange gewartet
- **WHEN** auf einer Pizza mit 2 Tomaten und 1 Käse alles passt und ihr Kunde nach 100 Sekunden nicht mehr zufrieden ist
- **THEN** steht bei der Wartezeit „zu lang“, beim Trinkgeld „+1 $“ und auf dem Knopf „8 $ kassieren“

#### Scenario: Rechtzeitig
- **WHEN** der Kunde beim Abkassieren noch zufrieden ist
- **THEN** fehlt die Zeile „Wartezeit“

#### Scenario: Kein Trinkgeld
- **WHEN** die Pizza drei Fehler hat
- **THEN** steht beim Trinkgeld „0 $“ in Rot
