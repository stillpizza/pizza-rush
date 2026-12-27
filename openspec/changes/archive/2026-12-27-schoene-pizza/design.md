# Design

## Context

Bisher liegt ein fertiges Bild des Bodens unter einzelnen Bildern ganzer Zutaten. In zwei Runden `/varianten` (Entwurfs-PR #59) hat der PO entschieden.

## Goals / Non-Goals

**Goals:** appetitliche Pizza in jedem Schritt, flüssig auf dem iPhone.
**Non-Goals:** neue Zutaten, neue Regeln.

## Decisions

- **Mischung aus B und C.** Große Stücke, ordentlich verteilt (B), unter zerlaufenem Käse (C). A mit vielen kleinen Stücken wirkte unruhig und ist im Ofen schlecht zu erkennen.
- **Das Spiel malt die Pizza selbst.** Jede Schicht hat Farbe und Höhe, das Licht kommt von links oben. So schmiegt sich der Käse an die Zutaten. Alternative waren gestapelte fertige Bilder: Dafür gibt es zu viele Beläge, und der Käse läge wie ein Aufkleber darüber.
- **Ein Maler für alle Stationen.** Zubereiten und Ofen zeigen dasselbe Bild gestaucht mit Teigkante darunter. Zwei Zeichnungen würden auseinanderlaufen.
- **In kleinen Häppchen und im Voraus malen.** Ein Bild kostet am PC etwa 60 bis 150 ms, auf einmal würde das Spiel ruckeln. Deshalb höchstens wenige Millisekunden je Bildschirmbild, und die nächste Backstufe entsteht schon vorher. Ein zweiter Rechenfaden (Worker) wäre die Alternative, aber mehr Technik und auf älteren iPhones nicht überall möglich.
- **Fester Zufall.** Gleicher Belag ergibt immer dasselbe Bild. Das macht Tests verlässlich und hält die Pizza zwischen den Stationen gleich.

## Risks / Trade-offs

- Rechenzeit auf dem iPhone ist nicht gemessen → Größe des Bildes und Zeit je Bildschirmbild begrenzen, nach dem Merge als Testauftrag an den PO.
- Bis ein neues Bild fertig ist, vergeht etwas Zeit → bis dahin liegen lose Stücke auf denselben Plätzen, danach blendet es weich über.
- Mehr Speicher je Pizza → nur die zuletzt gebrauchten Bilder bleiben, die Textur verschwindet mit der Pizza, und Zwischenbilder geben ihren Speicher sofort frei.

## Messung

Am PC ohne Grafikkarte, in der Auflösung eines iPhones: Das Malen kostet je Bildschirmbild meist 3 bis 6 ms, in Spitzen 11 ms (Chromium) und 18 ms (WebKit). Ein fertiges Bild einzusetzen kostet einmalig 7 bis 12 ms (Chromium) und 16 bis 23 ms (WebKit).
