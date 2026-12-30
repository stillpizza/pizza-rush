# Design

## Context

Der PO hat die Hinweise aus 0.24.0 auf dem iPhone gespielt und für gut befunden. Die neuen sehen genauso aus.

## Goals / Non-Goals

**Goals:** Der Spieler kennt die Folge eines Fehlers und kann ihn beim nächsten Mal vermeiden.
**Non-Goals:** eine durchgehende Anleitung.

## Decisions

- **„Zu viel“ kommt sofort, nicht erst vor dem Ofen.** So sieht der Spieler, welcher Griff der Fehler war, und legt nicht noch mehr darauf. Rückgängig machen kann er ihn in beiden Fällen nicht.
- **„Zu wenig“ kommt erst vor dem Ofen.** Vorher ist jede Pizza noch unvollständig. Danach ließe sich nichts mehr nachlegen.
- **Eine nicht bestellte Zutat zählt als „zu viel“.** Die Folge ist dieselbe, ein vierter Hinweis wäre nur eine Unterbrechung mehr.
- **Der Hinweis nennt den Abzug in Dollar.** „Der Kunde ist unzufrieden“ wäre kürzer, erklärt aber nicht, warum der Gewinn kleiner ist.
- **Das Schneiden wird erklärt, bevor etwas fliegt.** Der Spieler verpasst dabei nichts. „+1“, „+2“, „+2“ unter drei Zutaten zeigt, was ein langer Wisch bringt, so bleibt der Text kurz.

## Risks / Trade-offs

- Am Tag 1.1 können bei der ersten Pizza bis zu drei Hinweise kommen: zu viel, zu wenig, nicht geschnitten → nur, wenn der Spieler alle drei Fehler macht, und jeder nur einmal.
- Am Tag 1.2 kommen zwei Hinweise auf derselben Seite: erst zum Schneiden, später zum Schimmel → dazwischen fliegen mindestens 13 Zutaten.
