# erste-schritte Specification

## Purpose

Eine Hand macht neuen Spielern die erste Pizza vor, vom Annehmen bis zum Kassieren, ohne das Spiel anzuhalten.

## Requirements

### Requirement: Hand zeigt den nächsten Handgriff
Bis zur ersten verkauften Pizza SHALL eine Hand im Bild den nächsten Handgriff vormachen: annehmen, Station wechseln, Teig holen, ausrollen, Sauce, jede bestellte Zutat, in den Ofen, herausholen, schneiden, bestellte Extras, einpacken, kassieren. Sie SHALL tippen, wo man tippt, und ziehen, wo man zieht, und das wiederholen. Das Spiel SHALL dabei weiterlaufen und jede Eingabe annehmen.

#### Scenario: Erste Bestellung
- **WHEN** ein neuer Spieler am Tag 1.1 am Tresen steht und ein Kunde wartet
- **THEN** tippt die Hand auf „Annehmen“, und nach dem Annehmen auf „Zubereiten“

#### Scenario: Teig, Sauce, Belag
- **WHEN** 2 Tomaten und 1 Käse bestellt sind und der Spieler an der Station Zubereiten steht
- **THEN** zieht die Hand nacheinander den Teigballen auf die Arbeitsfläche, tippt darauf, bis er ausgerollt ist, zieht die Kelle darüber, dann zweimal die Tomate und einmal den Käse, und tippt auf „In den Ofen“

#### Scenario: Pizza backt noch
- **WHEN** der Spieler am Ofen steht und die Pizza noch nicht fertig ist
- **THEN** ist die Hand nicht zu sehen, und sie tippt auf die Pizza, sobald sie fertig ist

#### Scenario: Schneiden bis Kassieren
- **WHEN** die Pizza an der Station Anrichten liegt
- **THEN** zieht die Hand entlang jedes offenen Schnitts, dann jedes bestellte Extra über die Pizza, tippt auf „Einpacken“, „Abkassieren“ und am Tresen auf den Knopf zum Kassieren

#### Scenario: An der falschen Station
- **WHEN** eine Pizza zubereitet werden muss und der Spieler am Ofen steht
- **THEN** tippt die Hand auf „Zubereiten“

### Requirement: Hand drängt sich nicht auf
Die Hand SHALL erst erscheinen, wenn derselbe Handgriff 1,2 Sekunden lang ansteht und der Spieler so lange nichts berührt. Bei jeder Berührung SHALL sie verschwinden. Beim Schneiden der Zutaten und solange Details offen sind, SHALL sie nicht zu sehen sein. Backt eine Pizza noch und ist schon die nächste zu machen, SHALL sie nicht zum Ofen schicken.

#### Scenario: Zügiger Spieler
- **WHEN** der Spieler jeden Handgriff innerhalb von 1,2 Sekunden selbst beginnt
- **THEN** sieht er die Hand nie

#### Scenario: Eigener Zug
- **WHEN** die Hand den Teigballen zieht und der Spieler den Bildschirm berührt
- **THEN** verschwindet sie sofort, und die Berührung wirkt wie sonst

### Requirement: Nur beim ersten Mal
Mit der ersten verkauften Pizza SHALL die Hand für immer verschwinden, egal ob in der Story oder im endlosen Spiel. Sie SHALL erst wiederkommen, wenn der Spieler die Tutorials zurücksetzt oder seine Sterne mit einem neuen Spiel aufgibt. In einem Modus, dessen Tutorials aus sind, SHALL sie nicht erscheinen. Wer aus einer früheren Version schon einen Stern hat, SHALL sie nicht sehen, solange er die Tutorials nie zurückgesetzt hat.

#### Scenario: Zweite Pizza
- **WHEN** der Spieler die erste Pizza kassiert hat und der nächste Kunde wartet
- **THEN** erscheint keine Hand, auch nicht nach dem Neuladen oder im anderen Modus

#### Scenario: Zu früh aufgehört
- **WHEN** der Spieler vor der ersten verkauften Pizza den Tag neu startet
- **THEN** beginnt die Hand wieder beim Annehmen

#### Scenario: Tutorials zurückgesetzt
- **WHEN** ein Spieler mit Sternen die Tutorials zurücksetzt und einen Tag beginnt
- **THEN** zeigt die Hand wieder den Weg zur ersten Pizza

#### Scenario: Tutorials aus
- **WHEN** die Tutorials für die Story aus sind und ein neuer Spieler den Tag 1.1 beginnt
- **THEN** erscheint keine Hand
