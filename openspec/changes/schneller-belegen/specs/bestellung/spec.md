# Spec Delta

## MODIFIED Requirements

### Requirement: Ergebnis zeigen
Fertigt der Spieler eine Pizza ab, SHALL das Spiel 2 Sekunden lang zeigen, welche Zutaten fehlen, falsch oder zu viel sind und ob die gewünschte Backstufe getroffen ist. Es SHALL immer nur ein Ergebnis rechts unter den Backleisten stehen. Das Spiel läuft dabei weiter.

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
