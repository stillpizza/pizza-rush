# zutaten-schneiden Specification

## Purpose

Beschreibt, wie der Spieler Zutaten auf Vorrat schneidet: wie er auf diese Seite kommt, wie Zutaten und Schimmel fliegen, was ein Treffer bringt und wie viel in die Schalen passt.

## Requirements

### Requirement: Eigene Seite zum Schneiden
Zutaten SHALL der Spieler auf einer eigenen Seite schneiden, die er nur vom Zubereiten aus erreicht: über „Mehr Zutaten“ oder einen Tipp auf eine leere Schale. Dort SHALL er nur Bestellzettel, fliegende Zutaten und den Knopf „Zur Pizza“ sehen. „Zur Pizza“ SHALL zum Zubereiten zurückführen. Am Tag 1.1 SHALL es die Seite nicht geben.

#### Scenario: Mehr Zutaten
- **WHEN** der Spieler beim Zubereiten „Mehr Zutaten“ antippt
- **THEN** ist die Seite zum Schneiden zu sehen, Zutaten fliegen, und das Konto und die Knöpfe der Stationen sind ausgeblendet

#### Scenario: Leere Schale
- **WHEN** die Schale mit den Tomaten leer ist und der Spieler sie einmal antippt
- **THEN** ist die Seite zum Schneiden zu sehen

#### Scenario: Einmal zu viel getippt
- **WHEN** der Spieler mit einem Doppeltipp die letzte Tomate auflegt und innerhalb von 0,4 Sekunden noch einmal auf die Schale tippt
- **THEN** bleibt er beim Zubereiten

#### Scenario: Zur Pizza
- **WHEN** ein Teig mit Sauce und einer Zutat bereitliegt, der Spieler schneidet und dann „Zur Pizza“ antippt
- **THEN** ist sofort das Zubereiten zu sehen, und der Teig liegt unverändert da

#### Scenario: Tasten
- **WHEN** der Spieler beim Schneiden die Taste 1, 2 oder 3 drückt
- **THEN** ist diese Station zu sehen

#### Scenario: Nächster Besuch
- **WHEN** der Spieler die Seite verlässt, während Zutaten fliegen, und sie später wieder öffnet
- **THEN** sind die alten Zutaten weg, und sofort fliegen neue hoch

#### Scenario: Pizza muss aus dem Ofen
- **WHEN** eine Pizza im Ofen die gewünschte Backstufe erreicht, während der Spieler schneidet
- **THEN** steht an „Zur Pizza“ eine Flamme auf Grün, bis der Alarm beginnt

#### Scenario: Pizza backt zu lange
- **WHEN** der Spieler schneidet und der Alarm für eine Pizza im Ofen beginnt
- **THEN** ist der Knopf „Zur Pizza“ pulsierend rot und zeigt ein Ausrufezeichen, bis die Pizza verbrannt ist oder der Spieler das Schneiden verlässt

#### Scenario: Wisch beginnt auf dem Knopf
- **WHEN** der Spieler auf „Zur Pizza“ ansetzt und von dort durch eine Tomate wischt
- **THEN** ist die Tomate getroffen, und er schneidet weiter

### Requirement: Vorrat in Schalen
Von Tomate, Käse, Pilz, Speck, Salami, Paprika, Zwiebel, Brokkoli, Mais, Oliven, Aubergine und Mozzarella SHALL es je einen Vorrat von 0 bis 8 Portionen geben. Beim Belegen SHALL die Schale ihn als Zahl und als Bild zeigen, beim Schneiden SHALL er kurz an der getroffenen Zutat stehen. Das endlose Spiel SHALL mit 3 Portionen je Zutat beginnen, ein Arbeitstag mit dem Vorrat des Tages.

#### Scenario: Spielbeginn
- **WHEN** ein endloses Spiel beginnt und der Spieler die erste Pizza belegt
- **THEN** enthält jede der vier Schalen anfangs 3 Portionen

#### Scenario: Volle Schale
- **WHEN** 8 Tomaten vorrätig sind und der Spieler durch eine weitere wischt, die noch fliegt
- **THEN** steht an ihr kurz „Voll 8/8“, und es bleiben 8

#### Scenario: Alles voll
- **WHEN** von allen Zutaten, die es gibt, 8 Portionen vorrätig sind
- **THEN** steht „Alles voll!“ im Bild, und nichts Neues fliegt hoch

#### Scenario: Vorrat bleibt
- **WHEN** 6 Pilze in der Schale liegen und eine Pizza ohne Pilze in den Ofen und zum Kunden kommt
- **THEN** liegen dort weiterhin 6 Pilze

#### Scenario: Neuer Stand am Treffer
- **WHEN** 4 Tomaten vorrätig sind und der Spieler durch eine Tomate wischt
- **THEN** steht an ihr kurz „5/8“

### Requirement: Zutaten fliegen in Bögen
Beim Schneiden SHALL das Spiel alle 1 bis 1,3 Sekunden zwei oder drei zufällige Zutaten von unten hochwerfen, und zwar nur solche, die es schon gibt und deren Vorrat noch nicht voll ist. Fehlt für die offenen Bestellungen etwas, SHALL mindestens etwa jede zweite davon sein. Sie SHALL in einem Bogen über die freie Fläche fliegen und nach 2 bis 3 Sekunden wieder unten verschwinden.

#### Scenario: Gleiches Tempo auf jedem Gerät
- **WHEN** das Spiel auf einem Gerät mit 60 Hz und auf einem mit 120 Hz läuft
- **THEN** dauert derselbe Flug auf beiden gleich lang

#### Scenario: Zwei zugleich
- **WHEN** das Spiel zwei oder drei Zutaten auf einmal hochwirft
- **THEN** bleibt jede in einem eigenen Drittel der Breite, und sie überdecken sich nicht

#### Scenario: Im Bild
- **WHEN** 100 Zutaten geflogen sind
- **THEN** hat jede ihren höchsten Punkt unter den Bestellzetteln und über dem Knopf „Zur Pizza“ erreicht, und keine hat den linken oder rechten Rand verlassen

#### Scenario: Ganze Fläche
- **WHEN** 100 Zutaten geflogen sind
- **THEN** flogen in jedem Drittel der Breite welche, manche nur bis in die untere Hälfte der freien Fläche und manche bis ins obere Viertel

#### Scenario: Nur was noch passt
- **WHEN** von allen Zutaten außer Tomaten 8 Portionen vorrätig sind
- **THEN** fliegen außer Schimmel nur noch Tomaten hoch

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 10 Sekunden in eine andere App wechselt, zurückkommt und im Pause-Menü „Weiter“ antippt
- **THEN** fliegen die Zutaten dort weiter, wo sie waren

#### Scenario: Fehlendes fliegt öfter
- **WHEN** für die offenen Bestellungen nur Salami fehlt, noch keine Zutat voll ist und 200 Zutaten geflogen sind
- **THEN** waren mindestens 90 davon Salami, und auch andere Zutaten kamen vor

### Requirement: Zutat slicen
Wischt der Spieler mit Finger oder gedrückter Maustaste durch eine fliegende Zutat oder tippt sie innerhalb von 0,4 Sekunden zweimal an, SHALL sie in zwei Hälften zerfallen, die unten aus dem Bild fallen, und eine Portion in den Vorrat bringen. Ab der zweiten Zutat in einem Zug SHALL jede zwei Portionen bringen.

#### Scenario: Treffer
- **WHEN** 2 Tomaten vorrätig sind und der Spieler durch eine Tomate wischt
- **THEN** zerfällt sie in zwei Hälften, und 3 sind vorrätig

#### Scenario: Zwei in einem Zug
- **WHEN** der Spieler in einem Zug erst durch einen Pilz und dann durch eine Tomate wischt
- **THEN** kommen 1 Pilz und 2 Tomaten dazu, und an der Tomate steht kurz „Doppelt! +1“

#### Scenario: Drei in einem Zug
- **WHEN** der Spieler in einem Zug durch drei Zutaten wischt
- **THEN** kommen 5 Portionen dazu, und an der dritten Zutat steht kurz „Dreifach! +1“

#### Scenario: Schneller Zug
- **WHEN** der Finger so schnell wischt, dass er zwischen zwei Meldungen über eine Zutat hinwegspringt
- **THEN** ist sie trotzdem getroffen

#### Scenario: Ruhender Finger
- **WHEN** der Finger still auf der Fläche liegt und eine Zutat unter ihm hindurchfliegt
- **THEN** ist sie nicht getroffen

#### Scenario: Doppelt angetippt
- **WHEN** der Spieler eine Tomate antippt und innerhalb von 0,4 Sekunden an derselben Stelle noch einmal tippt
- **THEN** ist diese Tomate getroffen, auch wenn sie inzwischen ein Stück weitergeflogen ist

#### Scenario: Nur einmal getippt
- **WHEN** der Spieler einmal auf eine Zutat tippt, oder zweimal mit mehr als 0,4 Sekunden Abstand
- **THEN** fliegt sie weiter

### Requirement: Schimmel vermeiden
Zwischen den Zutaten SHALL gelegentlich Schimmel fliegen, frühestens nach 13 und spätestens nach 20 Zutaten. Trifft der Spieler ihn, SHALL der Vorrat jeder Zutat, die es schon gibt, um eine Portion sinken.

#### Scenario: Schimmel getroffen
- **WHEN** 3 Pilze, 4 Tomaten, kein Käse, 8 Speckstreifen und je 4 Portionen der übrigen Zutaten vorrätig sind und der Spieler durch Schimmel wischt oder ihn doppelt antippt
- **THEN** steht kurz „Schimmel! Überall −1“ im Bild, es bleiben 2 Pilze, 3 Tomaten, kein Käse, 7 Speckstreifen und je 3 Portionen der übrigen, und die Zutaten fliegen weiter

#### Scenario: Nicht getroffen
- **WHEN** der Schimmel vorbeifliegt
- **THEN** ändert sich nichts

#### Scenario: Häufigkeit
- **WHEN** 200 Zutaten geflogen sind
- **THEN** lagen zwischen zwei Mal Schimmel immer 13 bis 20 Zutaten
