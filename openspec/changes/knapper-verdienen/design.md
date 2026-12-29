# Design

## Context

Simulierte Spieler, je 20 Spiele zu 15 Minuten mit dem heutigen Tempo. Wie lange Handgriffe dauern und wie oft Fehler passieren, ist geschätzt.

| Spielweise | Konto heute | Konto neu |
| --- | --- | --- |
| geübt, ohne Fehler | 444 $ | 274 $ |
| geübt, kleine Patzer | 409 $ | 246 $ |
| geübt, öfter Fehler | 319 $ | 176 $ |
| kommt ins Stocken | 206 $ | 98 $ |
| Anfänger mit vielen Fehlern | 46 $ | 7 $, jedes fünfte Spiel pleite |

Gewinn je Pizza heute im Mittel: 10 $ ohne Fehler, 5 $ mit einem, 2 $ mit zwei, 2 $ Verlust mit drei. Neu sind es 6 $, 2 $, 0 $ und 3 $ Verlust.

## Goals / Non-Goals

**Goals:** Ein Fehler lässt einen kleinen Gewinn, zwei lassen keinen, ab drei gibt es Verlust (Vorgabe des PO).
**Non-Goals:** Ausgaben für Miete oder Ausbau, Level.

## Decisions

- **1 $ je Portion, so viel wie sie kostet.** Nur so gelten die Stufen für jede Bestellung. Mit 2 $ je Portion brächte eine große Pizza mit zwei Fehlern Gewinn und eine kleine schon Verlust.
- **2 $ je Fehler, dafür weniger Grundgewinn.** Mit 7 $ Grundpreis und 3 $ je Fehler gelten die Stufen auch (8 $, 3 $, 0 $), aber Geübte mit häufigen Fehlern hätten noch 240 $.
- **Niedrigerer Preis statt teurerer Zutaten.** Teurere Zutaten binden Geld, bevor der erste Kunde zahlt. Damit gingen auch Geübte manchmal schon nach wenigen Minuten pleite.

## Risks / Trade-offs

- Große Bestellungen machen mehr Arbeit, bringen aber nicht mehr Gewinn → Man kann sich Kunden ohnehin nicht aussuchen.
