## MODIFIED Requirements

### Requirement: Zutaten fliegen in Bögen
Beim Schneiden SHALL das Spiel alle 1 bis 1,3 Sekunden zwei oder drei zufällige Zutaten von unten hochwerfen, und zwar nur solche, deren Vorrat noch nicht voll ist. Fehlt für die offenen Bestellungen etwas, SHALL mindestens etwa jede zweite davon sein. Sie SHALL in einem Bogen über die freie Fläche fliegen und nach 2 bis 3 Sekunden wieder unten verschwinden.

#### Scenario: Gleiches Tempo auf jedem Gerät
- **WHEN** das Spiel auf einem Gerät mit 60 Hz und auf einem mit 120 Hz läuft
- **THEN** dauert derselbe Flug auf beiden gleich lang

#### Scenario: Zwei zugleich
- **WHEN** das Spiel zwei oder drei Zutaten auf einmal hochwirft
- **THEN** bleibt jede in einem eigenen Drittel der Breite, und sie überdecken sich nicht

#### Scenario: Im Bild
- **WHEN** 100 Zutaten geflogen sind
- **THEN** hat jede ihren höchsten Punkt unter den Bestellzetteln und über dem Knopf „Fertig“ erreicht, und keine hat den linken oder rechten Rand verlassen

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
