# Spec Delta

## MODIFIED Requirements

### Requirement: Station wechseln
Unten im Bild SHALL während des Spiels je ein großer Knopf für Tresen, Zubereiten, Ofen und Anrichten stehen, außer beim Schneiden. Eine Berührung SHALL sofort zu dieser Station wechseln, am Desktop auch die Tasten 1 bis 4.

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
- **WHEN** der Spieler die Taste 4 drückt oder den Knopf „Anrichten“ berührt
- **THEN** ist die Station Anrichten zu sehen

### Requirement: Zahlen an den Knöpfen
Jeder Knopf SHALL zeigen, wie viel an der Station wartet. Der Tresen SHALL dabei Kunden, die bestellen, mit einer Sprechblase und Kunden, die abholen, mit einem Dollarzeichen getrennt zählen. Wo nichts wartet, SHALL keine Zahl stehen. Während des Alarms im Ofen SHALL am Knopf „Ofen“ statt der Zahl ein Ausrufezeichen stehen.

#### Scenario: Tresen
- **WHEN** drei Kunden bestellen wollen und einer seine Pizza abholt
- **THEN** stehen am Knopf „Tresen“ eine Sprechblase mit 3 und ein Dollarzeichen mit 1

#### Scenario: Zubereiten und Ofen
- **WHEN** drei Bestellungen angenommen sind und die Pizza für eine davon im Ofen liegt
- **THEN** steht am Knopf „Zubereiten“ eine 2 und am Knopf „Ofen“ eine 1

#### Scenario: Pizza herausholen
- **WHEN** eine Pizza im Ofen die gewünschte Backstufe hat
- **THEN** ist die Zahl am Knopf „Ofen“ grün, bis der Alarm beginnt oder die Pizza herausgeholt wird

#### Scenario: Pizza backt zu lange
- **WHEN** der Spieler am Tresen ist und der Alarm für eine Pizza beginnt
- **THEN** ist der Knopf „Ofen“ pulsierend rot und zeigt ein Ausrufezeichen, bis die Pizza herausgeholt oder verbrannt ist

#### Scenario: Eine genau richtig, eine zu lange
- **WHEN** im Ofen eine Pizza die gewünschte Backstufe hat und für eine andere der Alarm läuft
- **THEN** zeigt der Knopf „Ofen“ den Alarm

#### Scenario: Alarm am Ofen
- **WHEN** der Spieler am Ofen ist und der Alarm für eine Pizza beginnt
- **THEN** bleibt der Knopf „Ofen“ gelb und zeigt ein Ausrufezeichen

#### Scenario: Nichts zu tun
- **WHEN** der Ofen leer ist
- **THEN** steht am Knopf „Ofen“ keine Zahl

#### Scenario: Fertig
- **WHEN** der Spieler zwei Pizzen aus dem Ofen holt und eine davon einpackt
- **THEN** steht am Knopf „Anrichten“ eine 1
