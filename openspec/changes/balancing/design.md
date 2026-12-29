# Design

## Context

Ein simulierter Spieler hat mit den echten Spielregeln je Spielweise 24 Spiele zu 12 Minuten gespielt. Wie lange Handgriffe dauern, ist geschätzt. Verlässlich ist daher der Vergleich zwischen alt und neu, nicht die einzelne Zahl.

| Spielweise | Konto heute | Konto neu |
| --- | --- | --- |
| sorgfältig, geübt | 325 $ | 351 $ |
| sorgfältig, gemütlich | 210 $ | 210 $ |
| langsam, mit Fehlern | 106 $ | 94 $ |
| schneidet nie, keine Extras | 234 $ | 167 $ |
| nur eine Zutat, sonst nichts | 148 $ | pleite |

Beim geübten Spieler sinkt der Leerlauf von 16 auf 7 %. Etwa ab der 30. Pizza kommt er nicht mehr nach.

## Goals / Non-Goals

**Goals:** Sorgfalt lohnt sich, Schludern führt zur Pleite, und jedes Spiel wird fordernder.
**Non-Goals:** ein Ende für sorgfältige Spieler, Ausgaben für das verdiente Geld.

## Decisions

- **Tempo nach verkauften Pizzen statt nach Zeit.** Nach Zeit würden Anfänger überrollt, bevor sie die Handgriffe können.
- **Höherer Abzug statt höherer Kosten.** Teurere Zutaten träfen auch, wer alles richtig macht.
- **Trinkgeld bis zwei Fehler.** Nur mit dem höheren Abzug bliebe Schludern bei richtiger Backstufe knapp im Plus. Gar keine Fehler zu erlauben, wäre für Anfänger zu streng.
- **Backzeiten bleiben.** Mit 8 statt 6 Sekunden je Stufe änderte sich in der Simulation fast nichts.

## Risks / Trade-offs

- Echte Hände sind anders als simulierte → Der PO prüft das Tempo auf dem iPhone, alle Werte lassen sich einzeln ändern.
