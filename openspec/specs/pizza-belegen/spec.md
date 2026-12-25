# pizza-belegen Specification

## Purpose

Beschreibt, wie Zutaten und Schimmel fliegen, wie der Spieler sie slict und was auf der Pizza landet, bis sie überladen ist.

## Requirements

### Requirement: Spiel starten
Das Spiel SHALL vom Startbildschirm aus per Tippen oder Leertaste beginnen. Der Startbildschirm SHALL die Versionsnummer zeigen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** der Spieler auf dem Startbildschirm tippt oder die Leertaste drückt
- **THEN** ist oben die freie Fläche zu sehen, darunter quer der leere Ofen mit der Pizzaschaufel und ganz unten die Arbeitsfläche ohne Teig, und die ersten Zutaten fliegen

#### Scenario: Versionsnummer
- **WHEN** der Startbildschirm zu sehen ist
- **THEN** steht unten „Version“ mit einer Nummer und dahinter in Klammern der kurze Commit, aus dem das Spiel gebaut wurde

### Requirement: Pizza überladen
Mit der 9. Zutat SHALL die Pizza überladen sein und verloren gehen.

#### Scenario: Eine Zutat zu viel
- **WHEN** auf der Pizza 8 Zutaten liegen und eine weitere landet
- **THEN** erscheint „Überladen!“, die Pizza fällt aus dem Bild, und alle fliegenden Zutaten verschwinden

#### Scenario: Neuer Boden
- **WHEN** seit dem Überladen 1,5 Sekunden vergangen sind
- **THEN** steht die Anzeige auf 0, Zutaten fliegen wieder, der Ausrollbereich ist leer, und der Spieler kann einen neuen Teigballen holen

#### Scenario: Teig bleibt liegen
- **WHEN** die Pizza überladen wird, während eine andere im Ofen backt
- **THEN** geht nur der Teig im Ausrollbereich verloren, und die Pizza im Ofen backt weiter

### Requirement: Zutaten fliegen in Bögen
Alle 1 bis 1,3 Sekunden SHALL das Spiel zwei oder drei zufällige Zutaten hinter dem Ofen hochwerfen. Sie SHALL in einem Bogen über die freie Fläche fliegen und nach 2 bis 3 Sekunden wieder hinter dem Ofen verschwinden.

#### Scenario: Gleiches Tempo auf jedem Gerät
- **WHEN** das Spiel auf einem Gerät mit 60 Hz und auf einem mit 120 Hz läuft
- **THEN** dauert derselbe Flug auf beiden gleich lang

#### Scenario: Zwei zugleich
- **WHEN** das Spiel zwei oder drei Zutaten auf einmal hochwirft
- **THEN** bleibt jede in einem eigenen Drittel der Breite, und sie überdecken sich nicht

#### Scenario: Im Bild
- **WHEN** 100 Zutaten geflogen sind
- **THEN** hat jede ihren höchsten Punkt unter dem Bestellzettel und über dem Ofen erreicht, und keine hat den linken oder rechten Rand verlassen

#### Scenario: Ganze Fläche
- **WHEN** 100 Zutaten geflogen sind
- **THEN** flogen in jedem Drittel der Breite welche, manche nur bis in die untere Hälfte der freien Fläche und manche bis ins obere Viertel

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 10 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** fliegen die Zutaten dort weiter, wo sie waren

### Requirement: Zutat slicen
Wischt der Spieler mit Finger oder gedrückter Maustaste durch eine fliegende Zutat oder tippt sie innerhalb von 0,4 Sekunden zweimal an, SHALL sie in zwei Hälften zerfallen und auf der Pizza landen, wenn im Ausrollbereich ein Boden mit Sauce liegt.

#### Scenario: Treffer
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler durch eine Tomate wischt
- **THEN** fallen ihre Hälften auf die Pizza, dort liegt eine Tomate, und die Anzeige der Zutaten steigt um 1

#### Scenario: Mehrere in einem Zug
- **WHEN** der Spieler in einem Zug durch zwei Zutaten wischt
- **THEN** landen beide auf der Pizza

#### Scenario: Schneller Zug
- **WHEN** der Finger so schnell wischt, dass er zwischen zwei Meldungen über eine Zutat hinwegspringt
- **THEN** ist sie trotzdem getroffen

#### Scenario: Ruhender Finger
- **WHEN** der Finger still auf der Fläche liegt und eine Zutat unter ihm hindurchfliegt
- **THEN** ist sie nicht getroffen

#### Scenario: Kein fertiger Boden
- **WHEN** kein Boden mit Sauce bereitliegt und der Spieler durch eine Zutat wischt
- **THEN** zerfällt sie, die Hälften fallen aus dem Bild, und die Anzeige bleibt auf 0

#### Scenario: Doppelt angetippt
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler eine Tomate antippt und innerhalb von 0,4 Sekunden an derselben Stelle noch einmal tippt
- **THEN** landet diese Tomate auf der Pizza, auch wenn sie inzwischen ein Stück weitergeflogen ist

#### Scenario: Nur einmal getippt
- **WHEN** der Spieler einmal auf eine Zutat tippt, oder zweimal mit mehr als 0,4 Sekunden Abstand
- **THEN** fliegt sie weiter

### Requirement: Schimmel vermeiden
Zwischen den Zutaten SHALL gelegentlich Schimmel fliegen, frühestens nach 13 und spätestens nach 20 Zutaten. Trifft der Spieler ihn, SHALL die Pizza verloren sein.

#### Scenario: Schimmel getroffen
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler durch Schimmel wischt oder ihn doppelt antippt
- **THEN** erscheint „Verdorben!“, die Pizza fällt samt Zutaten aus dem Bild, und nach 1,5 Sekunden geht es mit derselben Bestellung weiter

#### Scenario: Ohne fertigen Boden
- **WHEN** kein Boden mit Sauce bereitliegt und der Spieler durch Schimmel wischt
- **THEN** zerplatzt er, und sonst passiert nichts

#### Scenario: Nicht getroffen
- **WHEN** der Schimmel vorbeifliegt
- **THEN** ändert sich nichts

#### Scenario: Häufigkeit
- **WHEN** 200 Zutaten geflogen sind
- **THEN** lagen zwischen zwei Mal Schimmel immer 13 bis 20 Zutaten

### Requirement: Spiel öffnen
Darf der Browser noch keinen Ton abspielen und ist die Musik an, SHALL das Spiel zuerst um eine Berührung zum Öffnen bitten.

#### Scenario: Erste Berührung
- **WHEN** „Tippen zum Öffnen“ zu sehen ist und der Spieler tippt oder die Leertaste drückt
- **THEN** erscheint der Startbildschirm mit Starthinweis und Schaltern, und es beginnt noch kein Spiel

#### Scenario: Musik ausgeschaltet
- **WHEN** der Spieler die Musik früher ausgeschaltet hat und die Seite öffnet
- **THEN** erscheint gleich der Startbildschirm, und die erste Berührung startet das Spiel

#### Scenario: Ton schon erlaubt
- **WHEN** der Browser beim Öffnen sofort Ton erlaubt
- **THEN** erscheint gleich der Startbildschirm, und die Musik läuft ohne Berührung

#### Scenario: Kein Ton möglich
- **WHEN** der Browser gar keinen Ton abspielen kann
- **THEN** erscheint gleich der Startbildschirm
