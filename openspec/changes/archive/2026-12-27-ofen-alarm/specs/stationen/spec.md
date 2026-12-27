# stationen Specification Delta

## MODIFIED Requirements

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
- **THEN** steht am Knopf „Fertig“ eine 1
