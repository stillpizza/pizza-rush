# pizza-belegen Specification

## Purpose

Beschreibt, wie Zutaten fallen, wie der Spieler den Pizzaboden bewegt und was auf der Pizza landet, bis sie überladen ist.

## Requirements

### Requirement: Spiel starten
Das Spiel SHALL vom Startbildschirm aus per Tippen oder Leertaste beginnen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** der Spieler auf dem Startbildschirm tippt oder die Leertaste drückt
- **THEN** sind drei Zutatenspalten ohne Pizzaboden zu sehen, rechts daneben der leere Ofen und darunter die Arbeitsfläche ohne Teig, und Zutaten beginnen zu fallen

### Requirement: Zutaten fallen
Alle 0,6 Sekunden SHALL eine von vier Zutaten in einer zufälligen der drei Zutatenspalten erscheinen und in 2,6 Sekunden gleichmäßig bis auf die Höhe des Pizzabodens fallen.

#### Scenario: Gleiches Tempo auf jedem Gerät
- **WHEN** das Spiel auf einem Gerät mit 60 Hz und auf einem mit 120 Hz läuft
- **THEN** braucht eine Zutat auf beiden 2,6 Sekunden bis zum Pizzaboden

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 10 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** fallen die Zutaten dort weiter, wo sie waren

#### Scenario: Keine Zutaten im Ofen
- **WHEN** 100 Zutaten gefallen sind
- **THEN** war keine davon in der Ofenspalte

### Requirement: Pizzaboden mit dem Finger ziehen
Liegt ein Pizzaboden auf den Spalten, SHALL er waagerecht dem Finger folgen, solange dieser den Bildschirm berührt. Eine gedrückte Maustaste wirkt genauso. Beginnt die Berührung auf einer Pizza im Ofen oder auf der Arbeitsfläche, bewegt sie den Pizzaboden nicht.

#### Scenario: Ziehen
- **WHEN** der Spieler den Finger über der Arbeitsfläche auflegt und in die rechte Zutatenspalte zieht
- **THEN** ist der Pizzaboden unter dem Finger in der rechten Zutatenspalte, egal auf welcher Höhe der Finger liegt

#### Scenario: Loslassen zwischen zwei Spalten
- **WHEN** der Spieler den Finger zwischen zwei Zutatenspalten hebt
- **THEN** rastet der Pizzaboden in der nächstgelegenen Spalte ein

#### Scenario: Über den Rand hinaus
- **WHEN** der Spieler den Finger links über die äußere Zutatenspalte oder rechts über den Ofen hinaus zieht
- **THEN** bleibt der Pizzaboden in der äußeren Zutatenspalte oder über dem Ofen

### Requirement: Pizzaboden mit Pfeiltasten bewegen
Jeder Druck auf die linke oder rechte Pfeiltaste SHALL den Pizzaboden auf den Spalten um eine Spalte bewegen.

#### Scenario: Tastendruck
- **WHEN** der leere Pizzaboden in der mittleren Spalte ist und der Spieler einmal die rechte Pfeiltaste drückt
- **THEN** ist er in der rechten Zutatenspalte, und ein weiterer Druck nach rechts ändert nichts

#### Scenario: Kein Boden
- **WHEN** kein Pizzaboden auf den Spalten liegt und der Spieler eine Pfeiltaste drückt
- **THEN** ändert sich nichts

### Requirement: Zutat landet auf der Pizza
Erreicht eine Zutat die Höhe des Pizzabodens, SHALL sie ohne weitere Eingabe auf der Pizza landen, wenn ihre Spalte die nächstgelegene zum Pizzaboden ist.

#### Scenario: In der richtigen Spalte
- **WHEN** eine Zutat in der Spalte des Pizzabodens unten ankommt
- **THEN** ist sie auf der Pizza zu sehen, und die Anzeige der Zutaten steigt um 1

#### Scenario: Stehen bleiben
- **WHEN** der Pizzaboden in einer Spalte bleibt und dort nacheinander drei Zutaten ankommen
- **THEN** liegen alle drei auf der Pizza

#### Scenario: In einer anderen Spalte
- **WHEN** eine Zutat in einer Spalte ohne Pizzaboden unten ankommt
- **THEN** fällt sie weiter aus dem Bild, und auf der Pizza ändert sich nichts

#### Scenario: Kein Boden auf den Spalten
- **WHEN** 10 Sekunden lang kein Pizzaboden auf den Spalten liegt
- **THEN** fallen alle Zutaten vorbei, und die Anzeige bleibt auf 0

### Requirement: Pizza überladen
Mit der 9. Zutat SHALL die Pizza überladen sein und verloren gehen.

#### Scenario: Eine Zutat zu viel
- **WHEN** auf der Pizza 8 Zutaten liegen und eine weitere landet
- **THEN** erscheint „Überladen!“, die Pizza fällt aus dem Bild, und alle fallenden Zutaten verschwinden

#### Scenario: Neuer Boden
- **WHEN** seit dem Überladen 1,5 Sekunden vergangen sind
- **THEN** steht die Anzeige auf 0, Zutaten fallen wieder, auf den Spalten liegt kein Boden, und ein ausgerollter Boden mit genug Sauce lässt sich dorthin ziehen

#### Scenario: Teig bleibt liegen
- **WHEN** die Pizza überladen wird, während ein Teig im Ausrollbereich liegt
- **THEN** bleibt der Teig samt Sauce, wie er ist, und lässt sich weiter bearbeiten
