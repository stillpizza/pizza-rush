# bestellung Specification

## Purpose

Beschreibt, was Kunden bestellen, zu welcher Pizza eine Bestellung gehört und wie das Spiel zeigt, ob die Pizza dazu passt.

## Requirements

### Requirement: Kunde bestellt
Es SHALL immer genau eine Bestellung auf dem Bestellzettel oben im Bild stehen. Sie SHALL zufällig zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück und eine Backstufe nennen: halbfertig, fertig oder gut gebräunt.

#### Scenario: Erste Bestellung
- **WHEN** das Spiel beginnt
- **THEN** zeigt der Bestellzettel Zutaten, Mengen und die gewünschte Backstufe

#### Scenario: Viele Bestellungen
- **WHEN** 100 Kunden bestellt haben
- **THEN** hatte jede Bestellung zwei oder drei verschiedene Zutaten mit je 1 oder 2 Stück, und jede der drei Backstufen kam vor

### Requirement: Bestellzettel zählt mit
Der Bestellzettel SHALL zu jeder bestellten Zutat zeigen, wie viele davon auf der Pizza liegen und wie viele bestellt sind.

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
- **WHEN** die Pizza überladen wird
- **THEN** bleibt dieselbe Bestellung stehen, und ihre Zahlen beginnen wieder bei 0

### Requirement: Bestellung gehört zur Pizza
Kommt eine Pizza in den Ofen, SHALL die Bestellung zu dieser Pizza gehören und sofort der nächste Kunde bestellen.

#### Scenario: Ab in den Ofen
- **WHEN** der Spieler die belegte Pizza mit der Schaufel in den Ofen bringt
- **THEN** ist an ihr die gewünschte Backstufe dieser Bestellung zu sehen, und auf dem Zettel steht eine neue Bestellung

#### Scenario: Mehrere Pizzen im Ofen
- **WHEN** drei Pizzen im Ofen liegen und der Spieler die zweite zuerst abfertigt
- **THEN** wird sie mit ihrer eigenen Bestellung verglichen, und die Wünsche an den beiden anderen bleiben

#### Scenario: Ofen voll
- **WHEN** der Ofen voll ist und der Spieler die Schaufel für eine vierte Pizza antippt
- **THEN** bleibt ihre Bestellung auf dem Zettel

### Requirement: Ergebnis zeigen
Fertigt der Spieler eine Pizza ab, SHALL das Spiel 2 Sekunden lang zeigen, welche Zutaten fehlen, falsch oder zu viel sind und ob die gewünschte Backstufe getroffen ist. Es SHALL immer nur ein Ergebnis rechts unter dem Bestellzettel stehen. Das Spiel läuft dabei weiter.

#### Scenario: Alles richtig
- **WHEN** Zutaten, Mengen und Backstufe genau zur Bestellung passen
- **THEN** erscheint zusätzlich zu „Verkauft!“ der Hinweis „Perfekt!“

#### Scenario: Mit Fehlern verkauft
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, auf der Pizza 1 Tomate, 2 Käse und 1 Speck liegen und sie halbfertig, fertig oder gut gebräunt ist
- **THEN** ist sie verkauft, und das Ergebnis zeigt: 1 Tomate fehlt, 1 Käse zu viel, 1 Speck falsch

#### Scenario: Andere Backstufe
- **WHEN** der Kunde „Gut gebräunt“ wünscht und der Spieler die Pizza fertig abfertigt
- **THEN** ist sie verkauft, und das Ergebnis zeigt, dass die Backstufe nicht getroffen ist

#### Scenario: Gescheitert
- **WHEN** der Spieler eine rohe oder verkohlte Pizza abfertigt
- **THEN** ist die Bestellung gescheitert, auch wenn alle Zutaten stimmen

#### Scenario: Zwei kurz nacheinander
- **WHEN** der Spieler innerhalb von 2 Sekunden zwei Pizzen abfertigt
- **THEN** ersetzt das zweite Ergebnis das erste
