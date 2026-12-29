# Design

## Context

Simulierte Spieler, je 20 Spiele zu 15 Minuten mit dem heutigen Tempo. Wie lange Handgriffe dauern und wie oft Fehler passieren, ist geschätzt.

| Spielweise | Konto heute | Konto neu |
| --- | --- | --- |
| geübt, ohne Fehler | 444 $ | 266 $ |
| geübt, kleine Patzer | 409 $ | 229 $ |
| geübt, öfter Fehler | 319 $ | 135 $ |
| kommt ins Stocken | 206 $ | 36 $, jedes fünfte Spiel pleite |
| Anfänger mit vielen Fehlern | 46 $ | immer pleite, nach 7 Minuten |

Eine Pizza mit 5 bestellten Portionen und Extras bringt nach Abzug der Kosten ohne Fehler 6 $ (heute 10 $), mit einem Fehler 0 $ (heute 5 $) und mit zwei Fehlern 4 $ Verlust (heute 2 $ Gewinn).

## Goals / Non-Goals

**Goals:** Ein Fehler frisst den Gewinn einer mittleren Pizza auf, zwei machen Verlust. Wer sauber arbeitet, verdient weiter.
**Non-Goals:** Ausgaben für Miete oder Ausbau, Level.

## Decisions

- **Niedrigerer Preis statt teurerer Zutaten.** Teurere Zutaten wirken ähnlich, binden aber Geld, bevor der erste Kunde zahlt. In der Simulation gingen damit auch geübte Spieler manchmal schon nach wenigen Minuten pleite.
- **Nicht nur höhere Abzüge.** Bei 5 $ je Fehler und altem Preis bliebe Geübten mit häufigen Fehlern immer noch 278 $.
- **Warten bleibt ein Fehler, egal wie lange.** Zwei Fehler für verärgerte Kunden brächten gemütliche Spieler immer in die Pleite.

## Risks / Trade-offs

- Der Einstieg wird härter → Preis und Abzug sind zwei einzelne Werte, die der PO nach dem Test nachstellen kann.
