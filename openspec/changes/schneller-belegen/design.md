# Design

## Context

Nach einer einfachen Rechnung (ein Treffer alle 0,6 Sekunden) dauert das Belegen heute im Schnitt rund 6,7 Sekunden. Eine Pizza ist nach 8 Sekunden fertig, deshalb bleibt meist nur eine im Ofen.

## Goals / Non-Goals

**Goals:** Zwei bis drei Pizzen gleichzeitig im Ofen sind für geübte Spieler machbar.

**Non-Goals:** Endgültige Werte. Tempo, Menge und Schimmel hängen später vom Level ab.

## Decisions

- **Doppelt so viele Zutaten statt schnellerer.** Das Belegen sinkt rechnerisch auf rund 3 Sekunden, und jede Zutat bleibt gut zu treffen. Bestellte Zutaten zu bevorzugen, brächte nur noch rund 1 Sekunde und nähme dem Spieler das Auswählen ab.
- **Drei Bahnen.** Zutaten eines Wurfs können sich nicht überdecken, und auch die Mitte wird genutzt.
- **Schimmel nach 13 bis 20 statt 6 bis 10 Zutaten.** Bei doppelter Menge bleibt es bei rund einem Schimmel alle 8 Sekunden.
- **Beim Doppeltipp zählt die Zutat des ersten Tipps.** Sie fliegt zwischen den Tipps weiter, niemand muss ihr mit dem Finger folgen.
- **Backleiste statt zweiter Pizza oben.** Eine Leiste zeigt auch, wie lange es noch dauert. Ein kleines Pizzabild zeigt nur den Augenblick. Jede Leiste steht genau über ihrem Ofenplatz und fehlt, wenn er leer ist. So ist ohne Nachdenken klar, welche Pizza gemeint ist.
- **Konto nach rechts.** Links liegen jetzt die Leisten.

## Risks / Trade-offs

- [Zutaten verschiedener Würfe können sich kurz überdecken] → Unterschiedliche Höhen verteilen sie, auf dem iPhone prüfen.
- [Mehr Zutaten bedeuten mehr versehentliche Treffer] → Die Wischbreite bleibt, beim Balancing prüfen.
