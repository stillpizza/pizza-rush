## ADDED Requirements

### Requirement: Direkt zum Abkassieren
Liegt an der Station Fertig keine Pizza mehr und steht am Tresen mindestens eine zum Abholen bereit, SHALL an der Stelle von „Einpacken“ der grüne Knopf „Abkassieren“ stehen, nach dem Einpacken frühestens nach 0,4 Sekunden. Tippt der Spieler ihn an oder drückt er die Leertaste, SHALL der Tresen zu sehen sein. Kassiert SHALL erst dort werden.

#### Scenario: Letzte Pizza eingepackt
- **WHEN** nur Pizza 2 bereitliegt und der Spieler sie einpackt
- **THEN** steht kurz darauf „Abkassieren“ an der Stelle von „Einpacken“, und der Spieler ist weiter an der Station Fertig

#### Scenario: Zum Tresen
- **WHEN** der Spieler „Abkassieren“ antippt
- **THEN** ist der Tresen mit der Rechnung im Feld „Abholen“ zu sehen, und das Konto ist unverändert

#### Scenario: Noch eine Pizza da
- **WHEN** zwei Pizzen bereitliegen und der Spieler eine einpackt
- **THEN** steht dort weiter „Einpacken“ für die nächste

#### Scenario: Später zurück
- **WHEN** keine gebackene Pizza wartet, am Tresen noch ein Karton steht und der Spieler zur Station Fertig wechselt
- **THEN** steht dort „Abkassieren“

#### Scenario: Leertaste
- **WHEN** an der Station Fertig „Abkassieren“ steht und der Spieler die Leertaste drückt
- **THEN** ist der Tresen zu sehen

#### Scenario: Einpacken doppelt angetippt
- **WHEN** nur eine Pizza bereitliegt und der Spieler „Einpacken“ innerhalb von 0,4 Sekunden zweimal antippt
- **THEN** ist die Pizza eingepackt, und der Spieler ist weiter an der Station Fertig

#### Scenario: Abkassieren doppelt angetippt
- **WHEN** der Spieler „Abkassieren“ innerhalb von 0,4 Sekunden zweimal an derselben Stelle antippt
- **THEN** ist der Tresen zu sehen, und es ist noch nichts kassiert

## MODIFIED Requirements

### Requirement: Gebackene Pizza liegt bereit
Die Station Fertig SHALL eine gebackene Pizza groß von oben zeigen, mit ihrem Belag und ihrer Backstufe. Warten mehrere, SHALL die zuerst an der Reihe sein, die zuerst aus dem Ofen kam.

#### Scenario: Aus dem Ofen
- **WHEN** der Spieler eine klassisch gebackene Pizza mit 2 Tomaten herausholt und zur Station Fertig wechselt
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
