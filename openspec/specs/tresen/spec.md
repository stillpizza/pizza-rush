# tresen Specification

## Purpose

Beschreibt, wann Kunden an den Food Truck kommen, wie der Spieler Bestellungen annimmt und Pizzen abkassiert und wie lange die Kunden dabei geduldig bleiben.

## Requirements

### Requirement: Kunden stellen sich an
Zu Beginn SHALL ein Kunde am Tresen stehen und nach 10 Sekunden der nächste kommen. Danach SHALL im endlosen Spiel im Mittel alle 22 Sekunden einer kommen, mit jeder verkauften Pizza schneller: bis zur 10. um je 0,2 Sekunden, bis zur 40. um je 0,3 und danach um je 0,05, aber nie schneller als alle 5 Sekunden. Jeder Abstand SHALL zufällig bis zu 4 Sekunden kürzer oder länger sein. Neue Kunden SHALL sich links anstellen, höchstens vier zugleich. Am Arbeitstag gelten Zahl und Abstände des Tages.

#### Scenario: Die ersten Kunden
- **WHEN** seit Beginn des endlosen Spiels 11 Sekunden vergangen sind und der Spieler nichts angenommen hat
- **THEN** stehen links zwei Kunden

#### Scenario: Anfangstempo
- **WHEN** noch keine Pizza verkauft ist und gerade der zweite Kunde gekommen ist
- **THEN** kommt der dritte 18 bis 26 Sekunden später

#### Scenario: Sanfter Anfang
- **WHEN** 10 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 16 bis 24 Sekunden

#### Scenario: Das Tempo steigt
- **WHEN** 20 und später 40 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden erst 13 bis 21 und dann 7 bis 15 Sekunden

#### Scenario: Kaum noch zu schaffen
- **WHEN** 60 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 6 bis 14 Sekunden

#### Scenario: Höchstes Tempo
- **WHEN** 200 Pizzen verkauft sind
- **THEN** liegen zwischen zwei neuen Kunden 1 bis 9 Sekunden

#### Scenario: Neues Spiel
- **WHEN** nach einem endlosen Spiel mit 20 verkauften Pizzen ein neues beginnt
- **THEN** kommen die Kunden wieder im Anfangstempo

#### Scenario: Volle Schlange
- **WHEN** links vier Kunden stehen und der nächste kommen würde
- **THEN** kommt keiner dazu

#### Scenario: Niemand geht
- **WHEN** ein Kunde 5 Minuten gewartet hat
- **THEN** steht er immer noch da

### Requirement: Annehmen oder abkassieren
Der Tresen SHALL zwei getrennte Felder nebeneinander zeigen: links „Bestellen“ mit dem vordersten wartenden Kunden, rechts „Abholen“ mit der Pizza, die am längsten bereitsteht. Der Spieler SHALL frei wählen, welches er zuerst bedient.

#### Scenario: Beides zugleich
- **WHEN** ein Kunde bestellen will und ein anderer seine Pizza abholt
- **THEN** sind beide Kunden und beide Felder zu sehen, links mit dem Knopf „Annehmen“ und rechts mit dem Knopf zum Kassieren

#### Scenario: Erst annehmen
- **WHEN** beide Felder belegt sind und der Spieler „Annehmen“ antippt
- **THEN** ist die Bestellung angenommen, und die Pizza rechts wartet weiter auf das Abkassieren

#### Scenario: Leeres Feld
- **WHEN** keine Pizza zum Abholen bereitsteht
- **THEN** steht im rechten Feld „Noch nichts fertig“, und dort ist kein Knopf

### Requirement: Bestellung annehmen
Das Feld „Bestellen“ SHALL Zutaten, Mengen, gewünschte Backstufe, Stücke und Extras zeigen. Tippt der Spieler auf „Annehmen“, SHALL oben ein neuer Bestellzettel hängen und der nächste Kunde nach vorne rücken. Es SHALL höchstens vier Bestellzettel geben.

#### Scenario: Angenommen
- **WHEN** links zwei Kunden stehen und der Spieler „Annehmen“ antippt
- **THEN** hängt ein Bestellzettel mehr, und im Feld „Bestellen“ steht die Bestellung des zweiten Kunden

#### Scenario: Vier Bestellzettel
- **WHEN** schon vier Bestellzettel hängen
- **THEN** steht auf dem blassen Knopf „Erst ausliefern“, und ein Tipp darauf ändert nichts

#### Scenario: Zwei Extras
- **WHEN** der nächste Kunde Rucola und Knoblauchöl wünscht
- **THEN** zeigt das Feld „Bestellen“ ein Rucolablatt und eine Flasche Knoblauchöl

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

### Requirement: Geduld der Kunden
Die Zufriedenheit eines Kunden SHALL ab seiner Ankunft gleichmäßig sinken, bis er bezahlt hat, und nach 180 Sekunden leer sein. Er SHALL zuerst zufrieden, nach 90 Sekunden ungeduldig und nach 135 Sekunden verärgert sein. Wer es eilig hat, SHALL nach 60 Sekunden ungeduldig, nach 90 verärgert und nach 120 am Ende seiner Geduld sein.

#### Scenario: Gesicht wechselt
- **WHEN** ein Kunde 90 Sekunden da ist
- **THEN** schaut er am Tresen und auf seinem Bestellzettel nicht mehr zufrieden, sondern ungeduldig

#### Scenario: Annehmen hält die Zeit nicht an
- **WHEN** ein Kunde nach 60 Sekunden seine Bestellung aufgibt und seine Pizza 80 Sekunden später bereitsteht
- **THEN** ist er verärgert

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 60 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** sind die Kunden so zufrieden wie vorher

#### Scenario: In Eile
- **WHEN** ein eiliger Kunde 60 Sekunden da ist
- **THEN** ist er ungeduldig und sein Zeitbalken halb leer

### Requirement: Wartende Kunden bleiben am Tresen
Nach dem Annehmen SHALL der Kunde sichtbar von links nach rechts gehen und dort warten, bis er bezahlt hat. Er SHALL die Nummer seiner Bestellung tragen. Vorne SHALL stehen, wessen Pizza am längsten bereitsteht, sonst wer am längsten wartet.

#### Scenario: Von links nach rechts
- **WHEN** der Spieler „Annehmen“ antippt
- **THEN** geht derselbe Kunde nach rechts und trägt dort die Nummer, die auch auf seinem Zettel steht

#### Scenario: Voller Tresen
- **WHEN** vier Kunden bestellen wollen und vier auf ihre Pizza warten
- **THEN** sind alle acht zu sehen, links und rechts mit einer Lücke dazwischen, und keiner sieht aus wie ein anderer

#### Scenario: Pizza ist da
- **WHEN** die Kunden 1 und 2 warten und der Spieler Pizza 2 einpackt
- **THEN** steht Kunde 2 vorne bei seinem Karton und Kunde 1 dahinter

#### Scenario: Zwischendurch woanders
- **WHEN** der Spieler eine Bestellung annimmt, sofort zum Ofen wechselt und zurückkehrt
- **THEN** steht der Kunde rechts

### Requirement: Doppeltipp am Tresen zählt einmal
Nach einem Tipp auf „Annehmen“ SHALL ein weiterer Tipp darauf 0,2 Sekunden lang nichts bewirken. Für den Knopf zum Kassieren SHALL dasselbe gelten. Die beiden Knöpfe SHALL sich nicht gegenseitig sperren.

#### Scenario: Annehmen doppelt getippt
- **WHEN** links zwei Kunden stehen und der Spieler „Annehmen“ innerhalb von 0,2 Sekunden zweimal antippt
- **THEN** ist nur die Bestellung des ersten angenommen

#### Scenario: Kassieren doppelt getippt
- **WHEN** zwei Pizzen bereitstehen und der Spieler den Knopf zum Kassieren innerhalb von 0,2 Sekunden zweimal antippt
- **THEN** ist nur die erste bezahlt, und das Feld zeigt die zweite

#### Scenario: Zügig hintereinander
- **WHEN** links zwei Kunden stehen und der Spieler „Annehmen“ zweimal mit 0,25 Sekunden Abstand antippt
- **THEN** sind beide Bestellungen angenommen

#### Scenario: Erst annehmen, dann kassieren
- **WHEN** beide Felder belegt sind und der Spieler innerhalb von 0,2 Sekunden „Annehmen“ und dann den Knopf zum Kassieren antippt
- **THEN** ist die Bestellung angenommen und die Pizza bezahlt

### Requirement: Verpasste Kunden im endlosen Spiel
Stehen links schon vier Kunden, wenn im endlosen Spiel der nächste kommt, SHALL dieser weitergehen und verpasst sein. Ab dem ersten SHALL am Tresen stehen, wie viele von 10 schon verpasst sind. Am Arbeitstag SHALL keine solche Zahl stehen.

#### Scenario: Noch keiner verpasst
- **WHEN** ein endloses Spiel beginnt
- **THEN** ist am Tresen keine Anzeige für verpasste Kunden zu sehen

#### Scenario: Drei verpasst
- **WHEN** im endlosen Spiel drei Kunden an der vollen Schlange vorbeigegangen sind
- **THEN** steht am Tresen „Verpasst 3/10“

### Requirement: Verpasste Kunden sind zu bemerken
Geht ein Kunde an der vollen Schlange vorbei, SHALL das auf jeder Station und beim Schneiden 2,5 Sekunden lang in Rot dastehen: im endlosen Spiel als „Verpasst 3/10“, am Arbeitstag als „Kunde verpasst“. Ist der Spieler am Tresen, SHALL der Kunde hinter der Schlange zu sehen sein, wie er verärgert weitergeht.

#### Scenario: Beim Zubereiten
- **WHEN** der Spieler im endlosen Spiel eine Pizza belegt und der erste Kunde vorbeigeht
- **THEN** steht unter den Zetteln rot „Verpasst 1/10“ und verschwindet nach 2,5 Sekunden

#### Scenario: Am Arbeitstag
- **WHEN** am Tag 1.5 ein Kunde vorbeigeht
- **THEN** steht dort „Kunde verpasst“, ohne Zahl

#### Scenario: Am Tresen
- **WHEN** der Spieler am Tresen ist und ein Kunde die volle Schlange sieht
- **THEN** kommt er hinter der Schlange bis zur Mitte, schaut verärgert und geht nach rechts aus dem Bild

### Requirement: Besondere Gäste sind zu erkennen
Wer es eilig hat, SHALL am Tresen eine Stoppuhr neben dem Kopf tragen, wer von der Zeitung kommt, einen Notizblock. Das Abzeichen SHALL von der Ankunft bis zum Abholen zu sehen sein, auch wenn andere davor oder dahinter stehen.

#### Scenario: In der Schlange
- **WHEN** ein eiliger Kunde als dritter in der Schlange steht
- **THEN** ist seine Stoppuhr zu sehen

#### Scenario: Gewöhnliche Kunden
- **WHEN** ein Kunde es nicht eilig hat und nicht von der Zeitung ist
- **THEN** trägt er kein Abzeichen
