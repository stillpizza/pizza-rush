# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Extra auflegen`
- TO: `### Requirement: Extra verstreuen`

## MODIFIED Requirements

### Requirement: Extra verstreuen
Zieht der Spieler ein Extra über die Pizza, SHALL es dort landen, wo er entlangfährt. Eine Portion SHALL für etwa zwei Züge quer über die Pizza reichen. Tippt er Flasche, Streuer oder Schale innerhalb von 0,4 Sekunden zweimal an, SHALL sich die Portion von selbst über die ganze Pizza verteilen. Das SHALL bei allen sieben Extras gleich sein und vor und nach dem Schneiden gehen.

#### Scenario: Ziehen
- **WHEN** der Spieler Basilikum nur über der linken Hälfte der Pizza hin und her zieht, bis die Portion leer ist
- **THEN** liegen alle Blätter auf der linken Hälfte

#### Scenario: Träufeln
- **WHEN** der Spieler das Chiliöl einmal von links nach rechts über die Pizza zieht
- **THEN** liegt dort ein roter Faden Öl von links nach rechts

#### Scenario: Stillhalten
- **WHEN** der Spieler den Oregano 2 Sekunden lang still über eine Stelle der Pizza hält
- **THEN** rieselt er weiter auf diese Stelle, und der Balken am Schild wächst

#### Scenario: Schale doppelt antippen
- **WHEN** der Spieler die Schale mit Parmesan doppelt antippt
- **THEN** liegt Parmesan über die ganze Pizza verteilt

#### Scenario: Angefangen
- **WHEN** der Spieler Rucola einmal quer über die Pizza zieht und loslässt
- **THEN** zeigt ein Balken am Schild, dass etwa die halbe Portion drauf ist
- **AND** er kann mit dem Rest weitermachen, auch nach einem Wechsel zum Ofen und zurück

#### Scenario: Angefangen zählt nicht
- **WHEN** die Pizza mit der halben Portion Rucola eingepackt wird
- **THEN** gilt Rucola als fehlend, wenn er bestellt war, und sonst nicht als Fehler

#### Scenario: Gleich eingepackt
- **WHEN** der Spieler das bestellte Knoblauchöl doppelt antippt und sofort „Einpacken“ antippt
- **THEN** zählt das Knoblauchöl als erledigt

#### Scenario: Daneben
- **WHEN** der Spieler ein Extra neben der Pizza loslässt, ohne sie zu überfahren
- **THEN** bleibt die Pizza, wie sie ist, und das Konto auch

#### Scenario: Schon drauf
- **WHEN** eine ganze Portion Basilikum auf der Pizza liegt und der Spieler noch einmal zum Basilikum greift
- **THEN** erscheint kurz „Ist schon drauf“, und das Konto ändert sich nicht

#### Scenario: Falsches Extra
- **WHEN** Basilikum bestellt ist und der Spieler eine ganze Portion Rucola verstreut
- **THEN** bleibt der Rucola auf der Pizza, und Basilikum lässt sich noch dazugeben

## ADDED Requirements

### Requirement: Drei Extras stehen bereit
Zu jeder Pizza an der Station Fertig SHALL drei verschiedene der sieben Extras bereitstehen: alle bestellten und dazu falsche, an gemischten Plätzen. Öle SHALL in Flaschen, Gewürze in Streuern und Basilikum, Rucola und Parmesan in Schalen stehen. Sie SHALL nie ausgehen.

#### Scenario: Zwei bestellt
- **WHEN** Rucola und Knoblauchöl bestellt sind
- **THEN** stehen eine Schale Rucola, eine Flasche Knoblauchöl und ein drittes, nicht bestelltes Extra bereit

#### Scenario: Keines bestellt
- **WHEN** der Kunde kein Extra wünscht
- **THEN** stehen trotzdem drei bereit, und jedes davon wäre falsch

#### Scenario: Auswahl bleibt
- **WHEN** der Spieler zum Ofen und zurück wechselt
- **THEN** stehen dieselben drei Extras an denselben Plätzen

#### Scenario: Nächste Pizza
- **WHEN** der Spieler die Pizza einpackt und die nächste bereitliegt
- **THEN** stehen drei Extras passend zu deren Bestellung da

#### Scenario: Schon benutzt
- **WHEN** eine ganze Portion Chiliöl auf der Pizza ist
- **THEN** ist die Flasche blass, bis die nächste Pizza bereitliegt

#### Scenario: Keine Pizza
- **WHEN** keine gebackene Pizza wartet
- **THEN** ist kein Extra zu sehen
