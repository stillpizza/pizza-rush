# zutaten-schneiden Specification

## Purpose

Beschreibt, wie der Spieler Zutaten auf Vorrat schneidet: wie er auf diese Seite kommt, wie Zutaten und Schimmel fliegen, was ein Treffer bringt und wie viel in die Schalen passt.

## Requirements

### Requirement: Eigene Seite zum Schneiden
Zutaten SHALL der Spieler auf einer eigenen Seite schneiden, die er nur vom Zubereiten aus erreicht: über „Mehr Zutaten“ oder einen Tipp auf eine leere Schale. Dort SHALL er nur Bestellzettel, fliegende Zutaten, Schalen und den Knopf „Fertig“ sehen. „Fertig“ SHALL zum Zubereiten zurückführen.

#### Scenario: Mehr Zutaten
- **WHEN** der Spieler beim Zubereiten „Mehr Zutaten“ antippt
- **THEN** ist die Seite zum Schneiden zu sehen, Zutaten fliegen, und das Konto und die Knöpfe der Stationen sind ausgeblendet

#### Scenario: Leere Schale
- **WHEN** die Schale mit den Tomaten leer ist und der Spieler sie einmal antippt
- **THEN** ist die Seite zum Schneiden zu sehen

#### Scenario: Einmal zu viel getippt
- **WHEN** der Spieler mit einem Doppeltipp die letzte Tomate auflegt und innerhalb von 0,4 Sekunden noch einmal auf die Schale tippt
- **THEN** bleibt er beim Zubereiten

#### Scenario: Fertig
- **WHEN** ein Teig mit Sauce und einer Zutat bereitliegt, der Spieler schneidet und dann „Fertig“ berührt
- **THEN** ist sofort das Zubereiten zu sehen, und der Teig liegt unverändert da

#### Scenario: Tasten
- **WHEN** der Spieler beim Schneiden die Taste 1, 2 oder 3 drückt
- **THEN** ist diese Station zu sehen

#### Scenario: Nächster Besuch
- **WHEN** der Spieler die Seite verlässt, während Zutaten fliegen, und sie später wieder öffnet
- **THEN** sind die alten Zutaten weg, und sofort fliegen neue hoch

#### Scenario: Pizza muss aus dem Ofen
- **WHEN** eine Pizza im Ofen die gewünschte Backstufe erreicht, während der Spieler schneidet
- **THEN** steht an „Fertig“ eine Flamme auf Grün, bis der Alarm beginnt

#### Scenario: Pizza backt zu lange
- **WHEN** der Spieler schneidet und der Alarm für eine Pizza im Ofen beginnt
- **THEN** ist der Knopf „Fertig“ pulsierend rot und zeigt ein Ausrufezeichen, bis die Pizza verbrannt ist oder der Spieler das Schneiden verlässt

### Requirement: Vorrat in Schalen
Zu jeder Zutat SHALL es eine Schale geben, die 0 bis 8 Portionen fasst. Beim Zubereiten und beim Schneiden SHALL sie denselben Vorrat zeigen, als Zahl und als Bild. Jedes Spiel SHALL mit 4 Portionen je Zutat beginnen.

#### Scenario: Spielbeginn
- **WHEN** ein Spiel beginnt und der Spieler zum Zubereiten wechselt
- **THEN** stehen dort vier Schalen mit je 4 Pilzen, Tomaten, Käsestücken und Speckstreifen

#### Scenario: Volle Schale
- **WHEN** 8 Tomaten in der Schale liegen und der Spieler durch eine weitere wischt, die noch fliegt
- **THEN** steht an der Schale „Voll“, und es bleiben 8

#### Scenario: Alles voll
- **WHEN** alle vier Schalen voll sind
- **THEN** steht „Alles voll!“ im Bild, und nichts Neues fliegt hoch

#### Scenario: Vorrat bleibt
- **WHEN** 6 Pilze in der Schale liegen und eine Pizza ohne Pilze in den Ofen und zum Kunden kommt
- **THEN** liegen dort weiterhin 6 Pilze

### Requirement: Zutaten fliegen in Bögen
Beim Schneiden SHALL das Spiel alle 1 bis 1,3 Sekunden zwei oder drei zufällige Zutaten von unten hochwerfen, und zwar nur solche, deren Schale noch nicht voll ist. Sie SHALL in einem Bogen über die freie Fläche fliegen und nach 2 bis 3 Sekunden wieder unten verschwinden.

#### Scenario: Gleiches Tempo auf jedem Gerät
- **WHEN** das Spiel auf einem Gerät mit 60 Hz und auf einem mit 120 Hz läuft
- **THEN** dauert derselbe Flug auf beiden gleich lang

#### Scenario: Zwei zugleich
- **WHEN** das Spiel zwei oder drei Zutaten auf einmal hochwirft
- **THEN** bleibt jede in einem eigenen Drittel der Breite, und sie überdecken sich nicht

#### Scenario: Im Bild
- **WHEN** 100 Zutaten geflogen sind
- **THEN** hat jede ihren höchsten Punkt unter den Bestellzetteln und über den Schalen erreicht, und keine hat den linken oder rechten Rand verlassen

#### Scenario: Ganze Fläche
- **WHEN** 100 Zutaten geflogen sind
- **THEN** flogen in jedem Drittel der Breite welche, manche nur bis in die untere Hälfte der freien Fläche und manche bis ins obere Viertel

#### Scenario: Nur was noch passt
- **WHEN** nur noch die Schale mit den Tomaten nicht voll ist
- **THEN** fliegen außer Schimmel nur noch Tomaten hoch

#### Scenario: Unterbrechung
- **WHEN** der Spieler für 10 Sekunden in eine andere App wechselt und zurückkommt
- **THEN** fliegen die Zutaten dort weiter, wo sie waren

### Requirement: Zutat slicen
Wischt der Spieler mit Finger oder gedrückter Maustaste durch eine fliegende Zutat oder tippt sie innerhalb von 0,4 Sekunden zweimal an, SHALL sie in zwei Hälften zerfallen und eine Portion in ihre Schale bringen. Ab der zweiten Zutat in einem Zug SHALL jede zwei Portionen bringen.

#### Scenario: Treffer
- **WHEN** 2 Tomaten in der Schale liegen und der Spieler durch eine Tomate wischt
- **THEN** zerfällt sie in zwei Hälften, und in der Schale liegen 3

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
Zwischen den Zutaten SHALL gelegentlich Schimmel fliegen, frühestens nach 13 und spätestens nach 20 Zutaten. Trifft der Spieler ihn, SHALL jede Schale eine Portion verlieren.

#### Scenario: Schimmel getroffen
- **WHEN** 3 Pilze, 4 Tomaten, kein Käse und 8 Speckstreifen in den Schalen liegen und der Spieler durch Schimmel wischt oder ihn doppelt antippt
- **THEN** steht kurz „Schimmel! Überall −1“ im Bild, es bleiben 2 Pilze, 3 Tomaten, kein Käse und 7 Speckstreifen, und die Zutaten fliegen weiter

#### Scenario: Nicht getroffen
- **WHEN** der Schimmel vorbeifliegt
- **THEN** ändert sich nichts

#### Scenario: Häufigkeit
- **WHEN** 200 Zutaten geflogen sind
- **THEN** lagen zwischen zwei Mal Schimmel immer 13 bis 20 Zutaten
