# pizza-fertigmachen Specification

## Purpose

Beschreibt, wie der Spieler an der Station Fertig gebackene Pizzen in Stücke schneidet, mit einem Extra belegt und für den Kunden einpackt.

## Requirements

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
- **WHEN** keine gebackene Pizza wartet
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

### Requirement: Extra auflegen
Drei Schalen SHALL Basilikum, Rucola und Parmesan bereithalten und nie leer werden. Zieht der Spieler ein Extra auf die Pizza oder tippt er seine Schale innerhalb von 0,4 Sekunden zweimal an, SHALL es sich von selbst über die Pizza verteilen. Das SHALL vor und nach dem Schneiden gehen.

#### Scenario: Ziehen
- **WHEN** der Spieler Basilikum aus der Schale zieht und über der Pizza loslässt
- **THEN** liegt es über die ganze Pizza verteilt

#### Scenario: Schale doppelt antippen
- **WHEN** der Spieler die Schale mit Parmesan doppelt antippt
- **THEN** liegt Parmesan auf der Pizza

#### Scenario: Daneben
- **WHEN** der Spieler ein Extra neben der Pizza loslässt
- **THEN** bleibt die Pizza, wie sie ist, und das Konto auch

#### Scenario: Schon drauf
- **WHEN** Basilikum auf der Pizza liegt und der Spieler noch einmal Basilikum auflegt
- **THEN** erscheint kurz „Ist schon drauf“, und das Konto ändert sich nicht

#### Scenario: Falsches Extra
- **WHEN** Basilikum bestellt ist und der Spieler Rucola auflegt
- **THEN** bleibt der Rucola auf der Pizza, und Basilikum lässt sich noch dazulegen

### Requirement: Pizza einpacken
Sobald eine Pizza bereitliegt, SHALL der Knopf „Einpacken“ gelb sein, auch wenn Schnitte oder das Extra noch fehlen. Tippt der Spieler ihn an oder drückt er die Leertaste, SHALL die Pizza im Karton zum Abholen am Tresen stehen. Der Spieler bleibt dabei an der Station.

#### Scenario: Eingepackt
- **WHEN** Pizza 2 fertig geschnitten ist und der Spieler „Einpacken“ antippt
- **THEN** steht am Tresen der Karton zu Bestellung 2 zum Abholen bereit, und die Station Fertig zeigt die nächste Pizza oder „Noch keine Pizza hier“

#### Scenario: Nicht fertig geschnitten
- **WHEN** 6 Stücke bestellt sind, erst zwei Schnitte gesetzt sind und der Spieler „Einpacken“ antippt
- **THEN** ist die Pizza eingepackt und bleibt in 4 Stücke geschnitten

#### Scenario: Extra vergessen
- **WHEN** das bestellte Extra fehlt und der Spieler „Einpacken“ antippt
- **THEN** ist die Pizza ohne Extra eingepackt

#### Scenario: Leertaste
- **WHEN** an der Station Fertig eine Pizza liegt und der Spieler dort die Leertaste drückt
- **THEN** ist die Pizza eingepackt
