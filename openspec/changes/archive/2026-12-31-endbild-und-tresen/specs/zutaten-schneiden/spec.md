# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Fertig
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

#### Scenario: Wisch beginnt auf Fertig
- **WHEN** der Spieler auf „Zur Pizza“ ansetzt und von dort durch eine Tomate wischt
- **THEN** ist die Tomate getroffen, und er schneidet weiter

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
