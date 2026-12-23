# Spec Delta

## MODIFIED Requirements

### Requirement: Spiel starten
Das Spiel SHALL vom Startbildschirm aus per Tippen oder Leertaste beginnen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** der Spieler auf dem Startbildschirm tippt oder die Leertaste drückt
- **THEN** liegt ein leerer Pizzaboden in der mittleren von drei Zutatenspalten, rechts daneben ist der leere Ofen, und Zutaten beginnen zu fallen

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
Der Pizzaboden SHALL waagerecht dem Finger folgen, solange dieser den Bildschirm berührt. Eine gedrückte Maustaste wirkt genauso. Beginnt die Berührung auf einer Pizza im Ofen, bewegt sie den Pizzaboden nicht.

#### Scenario: Ziehen
- **WHEN** der Spieler den Finger auflegt und in die rechte Zutatenspalte zieht
- **THEN** ist der Pizzaboden unter dem Finger in der rechten Zutatenspalte, egal auf welcher Höhe der Finger liegt

#### Scenario: Loslassen zwischen zwei Spalten
- **WHEN** der Spieler den Finger zwischen zwei Zutatenspalten hebt
- **THEN** rastet der Pizzaboden in der nächstgelegenen Spalte ein

#### Scenario: Über den Rand hinaus
- **WHEN** der Spieler den Finger links über die äußere Zutatenspalte oder rechts über den Ofen hinaus zieht
- **THEN** bleibt der Pizzaboden in der äußeren Zutatenspalte oder über dem Ofen

### Requirement: Pizzaboden mit Pfeiltasten bewegen
Jeder Druck auf die linke oder rechte Pfeiltaste SHALL den Pizzaboden um eine Spalte bewegen.

#### Scenario: Tastendruck
- **WHEN** der leere Pizzaboden in der mittleren Spalte ist und der Spieler einmal die rechte Pfeiltaste drückt
- **THEN** ist er in der rechten Zutatenspalte, und ein weiterer Druck nach rechts ändert nichts
