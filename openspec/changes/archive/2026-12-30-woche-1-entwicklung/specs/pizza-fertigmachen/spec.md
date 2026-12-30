## MODIFIED Requirements

### Requirement: Drei Extras stehen bereit
Zu jeder Pizza an der Station Fertig SHALL drei verschiedene der sieben Extras bereitstehen: alle bestellten und dazu falsche, an gemischten Plätzen. Öle SHALL in Flaschen, Gewürze in Streuern und Basilikum, Rucola und Parmesan in Schalen stehen. Sie SHALL nie ausgehen. An den Tagen 1.1 und 1.2 SHALL dort keine stehen.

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
