# zubereiten Specification

## Purpose

Beschreibt, wie das Zubereiten in zwei Schritten abläuft und welche Zutaten dabei in den Schalen zur Wahl stehen.

## Requirements

### Requirement: Zwei Schritte beim Zubereiten
Zubereiten SHALL aus zwei Schritten bestehen: erst Teig und Sauce, dann das Belegen. In beiden SHALL die Pizza oben liegen und darunter nur zu greifen sein, was der Schritt braucht. „Mehr Zutaten“ und „In den Ofen“ SHALL in beiden stehen, ein Knopf zum Wechseln in keinem. Am Tag 1.1 SHALL „Mehr Zutaten“ fehlen.

#### Scenario: Teig und Sauce
- **WHEN** eine Bestellung angenommen ist und der Spieler zum Zubereiten wechselt
- **THEN** stehen unter dem leeren Ausrollbereich links die Teigballenbox und rechts der Topf Sauce, Schalen sind nicht zu sehen, und „In den Ofen“ ist blass

#### Scenario: Belegen
- **WHEN** die Sauce auf dem Teig ist und die Theke weitergefahren ist
- **THEN** stehen unter der Pizza vier Schalen, Teigballenbox und Topf sind nicht mehr zu sehen, und „In den Ofen“ ist blass, bis die erste Zutat liegt

### Requirement: Theke fährt von selbst weiter
Ist die Sauce auf dem Teig und eine Bestellung offen, SHALL die Theke von selbst zu den Schalen fahren und dort nach höchstens 1 Sekunde ankommen. Kommt die Pizza in den Ofen, SHALL die Theke zu Teig und Sauce zurückfahren.

#### Scenario: Nach der Sauce
- **WHEN** Bestellung 1 offen ist und der Spieler den Topf doppelt antippt
- **THEN** sind nach höchstens 1 Sekunde die vier Schalen da, ohne dass er noch etwas berührt

#### Scenario: Kelle noch in der Hand
- **WHEN** die gezogene Kelle den Teig erreicht und der Spieler sie 2 Sekunden lang nicht loslässt
- **THEN** bleibt die Theke so lange stehen und fährt erst nach dem Loslassen weiter

#### Scenario: Keine Bestellung offen
- **WHEN** keine Bestellung offen ist und der Spieler einen Boden mit Sauce fertig macht
- **THEN** bleiben Teigballenbox und Topf stehen, und auf dem blassen Knopf steht „Erst eine Bestellung annehmen“

#### Scenario: Bestellung kommt später
- **WHEN** der Spieler danach am Tresen eine Bestellung annimmt und zum Zubereiten zurückkehrt
- **THEN** fährt die Theke jetzt vor seinen Augen zu den Schalen

#### Scenario: Zwischendurch woanders
- **WHEN** der Spieler beim Belegen zum Ofen und zurück wechselt
- **THEN** sind sofort wieder die Schalen zu sehen

#### Scenario: Zurück zum Teig
- **WHEN** der Spieler beim Belegen „In den Ofen“ antippt
- **THEN** stehen nach höchstens 1 Sekunde wieder Teigballenbox und Topf da

### Requirement: Vier Schalen passend zur Bestellung
Beim Belegen SHALL es genau vier Schalen mit verschiedenen Zutaten geben: alle bestellten und dazu zufällige, die nicht bestellt sind. Ihre Plätze SHALL gemischt sein. Bis die Pizza im Ofen ist, SHALL die Auswahl gleich bleiben.

#### Scenario: Bestelltes ist dabei
- **WHEN** Käse, Salami und Paprika bestellt sind und das Belegen beginnt
- **THEN** stehen dort Schalen mit Käse, Salami und Paprika und eine vierte mit einer Zutat, die nicht bestellt ist

#### Scenario: Gemischte Plätze
- **WHEN** 100 Pizzen für Bestellungen mit Käse belegt wurden
- **THEN** stand der Käse auf jedem der vier Plätze mindestens einmal

#### Scenario: Auswahl bleibt
- **WHEN** der Spieler beim Belegen Zutaten schneiden geht und danach zurückkommt
- **THEN** stehen dieselben vier Zutaten an denselben Plätzen
