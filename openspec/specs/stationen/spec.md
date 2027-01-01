# stationen Specification

## Purpose

Beschreibt, wie der Spieler zwischen den Stationen im Food Truck wechselt, was dort weiterläuft und woran er erkennt, wo etwas zu tun ist.

## Requirements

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

### Requirement: Andere Stationen laufen weiter
Pizzen im Ofen und die Geduld der Kunden SHALL auf jeder Station und beim Schneiden weiterlaufen. Zutaten SHALL nur fliegen, solange der Spieler schneidet.

#### Scenario: Backen geht weiter
- **WHEN** eine Pizza in den Ofen kommt und der Spieler 6 Sekunden am Tresen bleibt
- **THEN** ist sie eine Backstufe weiter

#### Scenario: Zutaten warten
- **WHEN** 6 Tomaten in der Schale liegen und der Spieler für 5 Sekunden zum Tresen wechselt
- **THEN** liegen nach seiner Rückkehr weiterhin 6 in der Schale

#### Scenario: Backen beim Schneiden
- **WHEN** eine Pizza in den Ofen kommt und der Spieler danach 6 Sekunden lang schneidet
- **THEN** ist sie eine Backstufe weiter, und die Kunden haben 6 Sekunden länger gewartet

#### Scenario: Teig bleibt liegen
- **WHEN** ein ausgerollter Teig mit Sauce und einer Zutat bereitliegt und der Spieler zum Ofen und zurück wechselt
- **THEN** liegt der Teig unverändert da

### Requirement: Zahlen an den Knöpfen
Jeder Knopf SHALL zeigen, wie viel an der Station wartet. Der Tresen SHALL dabei Kunden, die bestellen, mit einer Sprechblase und Kunden, die abholen, mit einem Dollarzeichen getrennt zählen. Ist die Schlange voll und kommt noch jemand, SHALL die Sprechblase rot sein. Wo nichts wartet, SHALL keine Zahl stehen. Während des Alarms im Ofen SHALL am Knopf „Ofen“ statt der Zahl ein Ausrufezeichen stehen.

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

#### Scenario: Anrichten
- **WHEN** der Spieler zwei Pizzen aus dem Ofen holt und eine davon einpackt
- **THEN** steht am Knopf „Anrichten“ eine 1

#### Scenario: Volle Schlange
- **WHEN** vier Kunden bestellen wollen und noch weitere kommen
- **THEN** ist die Sprechblase am Knopf „Tresen“ rot, bis der Spieler eine Bestellung annimmt
