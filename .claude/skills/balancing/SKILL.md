---
name: balancing
description: Rechnet Änderungen an Tempo, Geld, Geduld und Schwierigkeit mit dem Simulator durch und zeigt dem PO vorher und nachher, bevor etwas geändert wird. Nutzen bei „/balancing“ und wenn ein Tag oder das endlose Spiel zu leicht, zu schwer, zu langsam oder zu knapp beim Geld ist.
---

# /balancing

Ziel: Der PO wählt anhand von Zahlen und bestätigt durch Spielen.

1. **Ziel klären.** Was soll sich wie anfühlen, für wen und ab wann? Zum Beispiel: „Ab Pizza 30 kommt auch ein schneller Spieler nicht mehr mit.“
2. **Heutigen Stand messen:** `npm run balancing -- <tag …>`, für das endlose Spiel `endlos`. Einzelne Läufe streuen, deshalb `--runden` nicht unter 200 senken. Alle Werte für vorher und nachher mit gleich vielen Runden.
3. **Varianten rechnen.** Zwei oder drei Einstellungen ausprobieren, immer nur eine Stellschraube auf einmal. Kann der Simulator die Frage nicht beantworten, ihn in `tools/simulate.ts` erweitern.
4. **Dem PO zeigen:** eine kleine Tabelle vorher und nachher für neu, geübt und schnell, dazu eine Empfehlung mit Begründung. Die gedachten Spieler sind geschätzt und an niemandem gemessen: Die Zahlen vergleichen zwei Stände, sie sagen kein echtes Ergebnis voraus. Echte Beobachtungen zählen mehr.
5. **Warten, bis er wählt.** Dann über `/feature` umsetzen, denn andere Zahlen sind geändertes Spielverhalten. Specs, Ziele für die Sterne und Tests mitziehen.
6. **Nachbarn prüfen:** Nach der Änderung alle Tage und das endlose Spiel noch einmal durchrechnen. Nichts darf sich ungewollt verschieben.
7. Ob es sich richtig anfühlt, entscheidet der PO beim Spielen: als Testauftrag mit Link nennen.
