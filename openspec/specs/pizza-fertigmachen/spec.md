# pizza-fertigmachen Specification

## Purpose

Beschreibt, wie der Spieler an der Station Anrichten gebackene Pizzen in Stücke schneidet, Extras darüberstreut und sie für den Kunden einpackt.

## Requirements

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

### Requirement: Pizza in Stücke schneiden
Markierungen am Rand SHALL zeigen, wo die Schnitte für die bestellten 4, 6 oder 8 Stücke liegen, keine davon senkrecht unter den Zetteln. Ein Wisch quer über die Pizza und durch ihr mittleres Drittel SHALL einen Schnitt an der Markierung setzen, die seiner Richtung am nächsten ist, etwa mittig zwischen zweien an der noch offenen. Ein Doppeltipp auf die Pizza innerhalb von 0,4 Sekunden SHALL den nächsten offenen Schnitt setzen.

#### Scenario: Sechs Stücke
- **WHEN** 6 Stücke bestellt sind und der Spieler einmal an jeder der drei Markierungen entlang wischt
- **THEN** ist die Pizza in 6 gleiche Stücke geschnitten, und es ist keine Markierung mehr zu sehen

#### Scenario: Etwas schief
- **WHEN** der Wisch um 10 Grad von einer Markierung abweicht
- **THEN** sitzt der Schnitt trotzdem genau an ihr

#### Scenario: Zwischen zwei Markierungen
- **WHEN** 4 Stücke bestellt sind und der Spieler einmal waagerecht und einmal senkrecht wischt
- **THEN** ist die Pizza in 4 gleiche Stücke geschnitten

#### Scenario: Doppelt antippen
- **WHEN** 4 Stücke bestellt sind und der Spieler die Pizza zweimal doppelt antippt
- **THEN** ist sie in 4 gleiche Stücke geschnitten

#### Scenario: An der Mitte vorbei
- **WHEN** der Wisch nur über den Rand der Pizza führt
- **THEN** entsteht kein Schnitt, und kurz erscheint „Durch die Mitte schneiden“

#### Scenario: Schon geschnitten
- **WHEN** der Spieler an einem vorhandenen Schnitt entlang wischt
- **THEN** ändert sich nichts, und kurz erscheint „Hier ist schon geschnitten“

#### Scenario: Zettel im Weg
- **WHEN** der Wisch auf einem Bestellzettel beginnt und durch die Mitte der Pizza führt
- **THEN** ist der Schnitt gesetzt, und es öffnen sich keine Details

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

### Requirement: Wartende Pizzen beim Anrichten
Liegen mehrere Pizzen zum Anrichten bereit, SHALL oben rechts neben der Pizza unter „Danach“ stehen, welche folgen: ihre Bestellnummern untereinander, die nächste zuoberst.

#### Scenario: Zwei warten
- **WHEN** der Spieler die Pizzen 2, 1 und 3 in dieser Reihenfolge aus dem Ofen geholt hat und zum Anrichten geht
- **THEN** liegt Pizza 2 da, und unter „Danach“ stehen 1 und 3

#### Scenario: Die letzte
- **WHEN** nur noch eine Pizza da ist
- **THEN** ist „Danach“ nicht zu sehen
