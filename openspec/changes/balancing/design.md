# Design

## Context

Simulierte Spieler haben mit den echten Spielregeln je 24 Spiele zu 15 Minuten gespielt, mit gelegentlichem Schimmel und verbrannten Pizzen. Wie lange Handgriffe dauern, ist geschätzt.

| Spielweise | Konto heute | Konto neu |
| --- | --- | --- |
| geübt, ohne Fehler | 405 $ | 443 $ |
| geübt, mit Patzern | 390 $ | 410 $ |
| gemütlich, mit Patzern | 325 $ | 246 $ |
| langsam, mit vielen Fehlern | 123 $ | 48 $ |
| schneidet nie, keine Extras | 290 $ | 123 $ |
| nur eine Zutat, sonst nichts | 181 $ | pleite |

## Goals / Non-Goals

**Goals:** Sorgfalt lohnt sich, Schludern führt zur Pleite, das höchste Tempo ist fordernd und schaffbar.
**Non-Goals:** ein Ende für sorgfältige Spieler, Level.

## Decisions

- **Höchstens alle 19 Sekunden ein Kunde.** Dauerhaft in diesem Tempo bedient ein geübter Spieler alle zufrieden, mit Patzern 95 %, bei 4 bis 5 % Leerlauf. Bei 17 Sekunden sind es mit Patzern nur noch 61 %, bei 22 hat er 14 % Leerlauf.
- **Tempo nach verkauften Pizzen statt nach Zeit.** So wird es für Anfänger später schneller.
- **Warten zählt als ein Fehler, egal wie lange.** Zwei Fehler für verärgerte Kunden brächten Anfänger in fast zwei von drei Spielen in die Pleite.
- **Die Zeile „Trinkgeld“ steht immer da, ohne Trinkgeld rot.** So sieht der Spieler, was ihm entgangen ist (Wunsch des PO).

## Risks / Trade-offs

- Echte Hände sind anders als simulierte → Der PO prüft das Tempo auf dem iPhone, die Höchststufe ist ein einzelner Wert.
