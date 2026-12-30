## MODIFIED Requirements

### Requirement: Pizza einpacken
Sobald eine Pizza bereitliegt, SHALL der Knopf „Einpacken“ gelb sein, auch wenn Schnitte oder das Extra noch fehlen. Tippt der Spieler ihn an oder drückt er die Leertaste, SHALL die Pizza im Karton zum Abholen am Tresen stehen. Der Spieler bleibt dabei an der Station. Nur beim ersten Mal an einem Arbeitstag SHALL vorher ein Hinweis kommen, wenn alle Schnitte oder alle bestellten Extras fehlen (siehe `hinweise`).

#### Scenario: Eingepackt
- **WHEN** Pizza 2 fertig geschnitten ist und der Spieler „Einpacken“ antippt
- **THEN** steht am Tresen der Karton zu Bestellung 2 zum Abholen bereit, und die Station Fertig zeigt die nächste Pizza oder „Noch keine Pizza hier“

#### Scenario: Nicht fertig geschnitten
- **WHEN** 6 Stücke bestellt sind, erst zwei Schnitte gesetzt sind und der Spieler „Einpacken“ antippt
- **THEN** ist die Pizza eingepackt und bleibt in 4 Stücke geschnitten

#### Scenario: Extra vergessen
- **WHEN** das bestellte Extra fehlt, der Spieler den Hinweis dazu schon kennt und er „Einpacken“ antippt
- **THEN** ist die Pizza ohne Extra eingepackt

#### Scenario: Leertaste
- **WHEN** an der Station Fertig eine fertig geschnittene Pizza mit allen Extras liegt und der Spieler dort die Leertaste drückt
- **THEN** ist die Pizza eingepackt
