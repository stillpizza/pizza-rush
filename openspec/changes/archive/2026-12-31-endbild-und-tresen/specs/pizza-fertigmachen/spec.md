# Spec Delta

## MODIFIED Requirements

### Requirement: Gebackene Pizza liegt bereit
Die Station Anrichten SHALL eine gebackene Pizza groß von oben zeigen, mit ihrem Belag und ihrer Backstufe. Warten mehrere, SHALL die zuerst an der Reihe sein, die zuerst aus dem Ofen kam.

#### Scenario: Aus dem Ofen
- **WHEN** der Spieler eine klassisch gebackene Pizza mit 2 Tomaten herausholt und zur Station Anrichten wechselt
- **THEN** liegt sie dort klassisch gebräunt mit 2 Tomaten

#### Scenario: Mehrere Pizzen
- **WHEN** der Spieler erst Pizza 2 und dann Pizza 1 aus dem Ofen holt
- **THEN** liegt Pizza 2 bereit und nach dem Einpacken Pizza 1

#### Scenario: Angefangene Pizza
- **WHEN** zwei von drei Schnitten gesetzt sind und der Spieler zum Ofen und zurück wechselt
- **THEN** sind beide Schnitte noch da

#### Scenario: Keine Pizza
- **WHEN** keine gebackene Pizza wartet und am Tresen keine zum Abholen bereitsteht
- **THEN** steht dort „Noch keine Pizza hier“, und ein Tipp auf den blassen Knopf „Einpacken“ ändert nichts

### Requirement: Pizza einpacken
Sobald eine Pizza bereitliegt, SHALL der Knopf „Einpacken“ gelb sein, auch wenn Schnitte oder das Extra noch fehlen. Tippt der Spieler ihn an oder drückt er die Leertaste, SHALL die Pizza im Karton zum Abholen am Tresen stehen. Der Spieler bleibt dabei an der Station. Nur beim ersten Mal SHALL vorher ein Hinweis kommen, wenn alle Schnitte oder alle bestellten Extras fehlen (siehe `hinweise`).

#### Scenario: Eingepackt
- **WHEN** Pizza 2 fertig geschnitten ist und der Spieler „Einpacken“ antippt
- **THEN** steht am Tresen der Karton zu Bestellung 2 zum Abholen bereit, und die Station Anrichten zeigt die nächste Pizza oder „Noch keine Pizza hier“

#### Scenario: Nicht fertig geschnitten
- **WHEN** 6 Stücke bestellt sind, erst zwei Schnitte gesetzt sind und der Spieler „Einpacken“ antippt
- **THEN** ist die Pizza eingepackt und bleibt in 4 Stücke geschnitten

#### Scenario: Extra vergessen
- **WHEN** das bestellte Extra fehlt, der Spieler den Hinweis dazu schon kennt und er „Einpacken“ antippt
- **THEN** ist die Pizza ohne Extra eingepackt

#### Scenario: Leertaste
- **WHEN** an der Station Anrichten eine fertig geschnittene Pizza mit allen Extras liegt und der Spieler dort die Leertaste drückt
- **THEN** ist die Pizza eingepackt

### Requirement: Direkt zum Abkassieren
Liegt an der Station Anrichten keine Pizza mehr und steht am Tresen mindestens eine zum Abholen bereit, SHALL an der Stelle von „Einpacken“ der grüne Knopf „Abkassieren“ stehen, nach dem Einpacken sofort. In den ersten 0,3 Sekunden danach SHALL er noch nichts bewirken. Tippt der Spieler ihn an oder drückt er die Leertaste, SHALL der Tresen zu sehen sein. Kassiert SHALL erst dort werden.

#### Scenario: Letzte Pizza eingepackt
- **WHEN** nur Pizza 2 bereitliegt und der Spieler sie einpackt
- **THEN** steht sofort „Abkassieren“ an der Stelle von „Einpacken“, und der Spieler ist weiter an der Station Anrichten

#### Scenario: Zum Tresen
- **WHEN** der Spieler „Abkassieren“ antippt
- **THEN** ist der Tresen mit der Rechnung im Feld „Abholen“ zu sehen, und das Konto ist unverändert

#### Scenario: Noch eine Pizza da
- **WHEN** zwei Pizzen bereitliegen und der Spieler eine einpackt
- **THEN** steht dort weiter „Einpacken“ für die nächste

#### Scenario: Später zurück
- **WHEN** keine gebackene Pizza wartet, am Tresen noch ein Karton steht und der Spieler zur Station Anrichten wechselt
- **THEN** steht dort „Abkassieren“

#### Scenario: Leertaste
- **WHEN** an der Station Anrichten „Abkassieren“ steht und der Spieler die Leertaste drückt
- **THEN** ist der Tresen zu sehen

#### Scenario: Einpacken doppelt angetippt
- **WHEN** nur eine Pizza bereitliegt und der Spieler „Einpacken“ innerhalb von 0,3 Sekunden zweimal antippt
- **THEN** ist die Pizza eingepackt, und der Spieler ist weiter an der Station Anrichten

#### Scenario: Abkassieren doppelt angetippt
- **WHEN** der Spieler „Abkassieren“ innerhalb von 0,4 Sekunden zweimal an derselben Stelle antippt
- **THEN** ist der Tresen zu sehen, und es ist noch nichts kassiert

### Requirement: Drei Extras stehen bereit
Zu jeder Pizza an der Station Anrichten SHALL drei verschiedene der sieben Extras bereitstehen: alle bestellten und dazu falsche, an gemischten Plätzen. Öle SHALL in Flaschen, Gewürze in Streuern und Basilikum, Rucola und Parmesan in Schalen stehen. Sie SHALL nie ausgehen. An den Tagen 1.1 und 1.2 SHALL dort keine stehen.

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
