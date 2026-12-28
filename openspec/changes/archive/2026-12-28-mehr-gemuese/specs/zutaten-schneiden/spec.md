## MODIFIED Requirements

### Requirement: Vorrat in Schalen
Von Tomate, Käse, Pilz, Speck, Salami, Paprika, Zwiebel, Brokkoli, Mais, Oliven, Aubergine und Mozzarella SHALL es je einen Vorrat von 0 bis 8 Portionen geben. Beim Belegen SHALL die Schale ihn als Zahl und als Bild zeigen, beim Schneiden SHALL er kurz an der getroffenen Zutat stehen. Jedes Spiel SHALL mit 3 Portionen je Zutat beginnen.

#### Scenario: Spielbeginn
- **WHEN** ein Spiel beginnt und der Spieler die erste Pizza belegt
- **THEN** enthält jede der vier Schalen anfangs 3 Portionen

#### Scenario: Volle Schale
- **WHEN** 8 Tomaten vorrätig sind und der Spieler durch eine weitere wischt, die noch fliegt
- **THEN** steht an ihr kurz „Voll 8/8“, und es bleiben 8

#### Scenario: Alles voll
- **WHEN** von allen zwölf Zutaten 8 Portionen vorrätig sind
- **THEN** steht „Alles voll!“ im Bild, und nichts Neues fliegt hoch

#### Scenario: Vorrat bleibt
- **WHEN** 6 Pilze in der Schale liegen und eine Pizza ohne Pilze in den Ofen und zum Kunden kommt
- **THEN** liegen dort weiterhin 6 Pilze

#### Scenario: Neuer Stand am Treffer
- **WHEN** 4 Tomaten vorrätig sind und der Spieler durch eine Tomate wischt
- **THEN** steht an ihr kurz „5/8“

### Requirement: Schimmel vermeiden
Zwischen den Zutaten SHALL gelegentlich Schimmel fliegen, frühestens nach 13 und spätestens nach 20 Zutaten. Trifft der Spieler ihn, SHALL der Vorrat jeder der zwölf Zutaten um eine Portion sinken.

#### Scenario: Schimmel getroffen
- **WHEN** 3 Pilze, 4 Tomaten, kein Käse, 8 Speckstreifen und je 4 Portionen der übrigen Zutaten vorrätig sind und der Spieler durch Schimmel wischt oder ihn doppelt antippt
- **THEN** steht kurz „Schimmel! Überall −1“ im Bild, es bleiben 2 Pilze, 3 Tomaten, kein Käse, 7 Speckstreifen und je 3 Portionen der übrigen, und die Zutaten fliegen weiter

#### Scenario: Nicht getroffen
- **WHEN** der Schimmel vorbeifliegt
- **THEN** ändert sich nichts

#### Scenario: Häufigkeit
- **WHEN** 200 Zutaten geflogen sind
- **THEN** lagen zwischen zwei Mal Schimmel immer 13 bis 20 Zutaten
