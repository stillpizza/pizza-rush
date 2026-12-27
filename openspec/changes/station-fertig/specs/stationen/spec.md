# Spec Delta

## MODIFIED Requirements

### Requirement: Station wechseln
Unten im Bild SHALL während des Spiels je ein großer Knopf für Tresen, Zubereiten, Ofen und Fertig stehen, außer beim Schneiden. Eine Berührung SHALL sofort zu dieser Station wechseln, am Desktop auch die Tasten 1 bis 4.

#### Scenario: Antippen
- **WHEN** der Spieler am Tresen den Knopf „Ofen“ berührt
- **THEN** ist der Ofen zu sehen, noch bevor er loslässt, und der Knopf „Ofen“ ist hervorgehoben

#### Scenario: Taste
- **WHEN** der Spieler die Taste 2 drückt
- **THEN** ist die Station Zubereiten zu sehen

#### Scenario: Spielbeginn
- **WHEN** ein Spiel beginnt
- **THEN** ist der Tresen zu sehen

#### Scenario: Vierte Station
- **WHEN** der Spieler die Taste 4 drückt oder den Knopf „Fertig“ berührt
- **THEN** ist die Station Fertig zu sehen

### Requirement: Zahlen an den Knöpfen
Jeder Knopf SHALL zeigen, wie viel an der Station wartet. Der Tresen SHALL dabei Kunden, die bestellen, mit einer Sprechblase und Kunden, die abholen, mit einem Dollarzeichen getrennt zählen. Wo nichts wartet, SHALL keine Zahl stehen.

#### Scenario: Tresen
- **WHEN** drei Kunden bestellen wollen und einer seine Pizza abholt
- **THEN** stehen am Knopf „Tresen“ eine Sprechblase mit 3 und ein Dollarzeichen mit 1

#### Scenario: Zubereiten und Ofen
- **WHEN** drei Bestellungen angenommen sind und die Pizza für eine davon im Ofen liegt
- **THEN** steht am Knopf „Zubereiten“ eine 2 und am Knopf „Ofen“ eine 1

#### Scenario: Pizza herausholen
- **WHEN** eine Pizza im Ofen die gewünschte Backstufe hat
- **THEN** ist die Zahl am Knopf „Ofen“ grün, bis die Stufe vorbei ist oder die Pizza herausgeholt wird

#### Scenario: Nichts zu tun
- **WHEN** der Ofen leer ist
- **THEN** steht am Knopf „Ofen“ keine Zahl

#### Scenario: Fertig
- **WHEN** der Spieler zwei Pizzen aus dem Ofen holt und eine davon einpackt
- **THEN** steht am Knopf „Fertig“ eine 1
