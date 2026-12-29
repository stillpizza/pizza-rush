# Design

## Context

Simulierte Spieler haben mit den echten Spielregeln je 24 Spiele zu 15 Minuten gespielt, mit gelegentlichem Schimmel und verbrannten Pizzen. Wie lange Handgriffe dauern, ist geschätzt.

| Spielweise | Konto heute | Konto neu |
| --- | --- | --- |
| geübt, ohne Fehler | 405 $ | 395 $ |
| geübt, mit Patzern | 390 $ | 369 $ |
| gemütlich, mit Patzern | 325 $ | 276 $ |
| langsam, mit vielen Fehlern | 123 $ | 49 $ |
| schneidet nie, keine Extras | 290 $ | 110 $ |
| nur eine Zutat, sonst nichts | 181 $ | pleite |

## Goals / Non-Goals

**Goals:** Sorgfalt lohnt sich, Schludern führt zur Pleite, das höchste Tempo ist fordernd und schaffbar.
**Non-Goals:** ein Ende für sorgfältige Spieler, Level.

## Decisions

- **Höchstens alle 19 Sekunden ein Kunde.** Dauerhaft in diesem Tempo bedient ein geübter Spieler alle zufrieden, mit Patzern 94 %, bei 3 bis 5 % Leerlauf. Bei 17 Sekunden sind es mit Patzern nur noch 61 %, bei 22 hat er 14 % Leerlauf.
- **Tempo nach verkauften Pizzen statt nach Zeit.** So bekommen Anfänger länger Ruhe.
- **Warten zählt als ein Fehler, egal wie lange.** Zwei Fehler für verärgerte Kunden brächten Anfänger in fast zwei von drei Spielen in die Pleite.
- **Ohne Trinkgeld keine Zeile dafür.** Sonst würde die Rechnung mit der Wartezeit bei vielen Fehlern zu klein zum Lesen.

## Risks / Trade-offs

- Echte Hände sind anders als simulierte → Der PO prüft das Tempo auf dem iPhone, die Höchststufe ist ein einzelner Wert.
