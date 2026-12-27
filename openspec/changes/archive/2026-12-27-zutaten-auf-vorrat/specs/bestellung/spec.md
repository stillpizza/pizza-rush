# Spec Delta

## ADDED Requirements

### Requirement: Zettel beim Schneiden
Beim Schneiden SHALL jeder Zettel, dessen Pizza noch nicht im Ofen ist, die Zutaten und Mengen zeigen, die für sie noch fehlen. Reicht der Vorrat dafür, SHALL die Zutat grün sein. Der Vorrat SHALL dabei zuerst für die älteste Bestellung zählen.

#### Scenario: Mehrere Bestellungen
- **WHEN** die Zettel 1 bis 3 hängen, die Pizza zu Bestellung 1 im Ofen liegt und der Spieler schneidet
- **THEN** zeigen die Zettel 2 und 3 ihre Zutaten mit Mengen, und Zettel 1 zeigt nur Nummer, Gesicht und Zeitbalken

#### Scenario: Schon belegt
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, davon 1 Tomate und 1 Käse auf der Pizza liegen und der Spieler zum Schneiden wechselt
- **THEN** zeigt der Zettel nur noch eine Tomate

#### Scenario: Vorrat reicht
- **WHEN** die Bestellungen 1 und 2 je 2 Tomaten brauchen und 3 in der Schale liegen
- **THEN** ist die Tomate auf Zettel 1 grün und auf Zettel 2 noch nicht, und mit der vierten Tomate wird sie auch dort grün

## MODIFIED Requirements

### Requirement: Bestellzettel zählt mit
Beim Zubereiten SHALL der Zettel, dessen Pizza gerade dran ist, breiter sein und zu jeder bestellten Zutat zeigen, wie viele davon auf der Pizza liegen und wie viele bestellt sind. Alle anderen Zettel SHALL keine Zutaten zeigen, auf den anderen Stationen auch dieser nicht.

#### Scenario: Bestellte Zutat
- **WHEN** 2 Tomaten bestellt sind und eine landet
- **THEN** steht bei der Tomate „1/2“, und nach der zweiten ist sie als erledigt erkennbar

#### Scenario: Zu viel
- **WHEN** 1 Käse bestellt ist und ein zweiter landet
- **THEN** steht beim Käse „2/1“, und er ist als Fehler erkennbar

#### Scenario: Falsche Zutat
- **WHEN** kein Speck bestellt ist und einer landet
- **THEN** erscheint der Speck zusätzlich auf dem Zettel und ist als Fehler erkennbar

#### Scenario: Überladen
- **WHEN** auf der Pizza 8 Portionen liegen und der Spieler noch eine auflegen will
- **THEN** ändern sich die Zahlen auf dem Zettel nicht

#### Scenario: Andere Station
- **WHEN** drei Zettel hängen und der Spieler vom Zubereiten zum Ofen wechselt
- **THEN** sind alle drei Zettel gleich breit und ohne Zutaten

### Requirement: Details auf dem Zettel
Tippt der Spieler einen Zettel an, SHALL das Spiel Zutaten, Mengen, gewünschte Backstufe, Zufriedenheit und die Station dieser Bestellung zeigen. Das Spiel läuft dabei weiter. Die nächste Berührung SHALL die Details schließen.

#### Scenario: Öffnen und schließen
- **WHEN** der Spieler beim Ofen Zettel 2 antippt und danach irgendwo in die Mitte tippt
- **THEN** erscheinen die Details zu Bestellung 2 und verschwinden wieder, und keine Pizza hat den Ofen verlassen

#### Scenario: Gleich weiter
- **WHEN** Details offen sind und der Spieler einen Knopf unten berührt
- **THEN** sind sie geschlossen, und die gewählte Station ist zu sehen

#### Scenario: Wischen ist kein Antippen
- **WHEN** der Spieler beim Schneiden auf einem Zettel ansetzt und durch eine Tomate wischt
- **THEN** ist die Tomate getroffen, und es öffnen sich keine Details
