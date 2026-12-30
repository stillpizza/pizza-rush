# Design

## Context

Der PO hat Anlass, Häufigkeit und die Knöpfe auf dem Startbildschirm beschrieben. Die Entwürfe zeigen sie im Aussehen des Pause-Menüs.

## Goals / Non-Goals

**Goals:** jeden Fehler einmal erklären, bevor er Geld kostet, ohne Geübte zu bremsen.
**Non-Goals:** eine durchgehende Anleitung.

## Decisions

- **Ein „OK“ statt „Nachholen“ und „Trotzdem einpacken“.** Danach liegt die Pizza noch da, und beide Wege stehen offen. Ein zweiter Knopf wäre nur eine Entscheidung mehr.
- **Der Hinweis zur Bräunung kommt erst, wenn der Ofen zu sehen ist.** Beim Zubereiten wäre vom Tacho noch nichts zu sehen.
- **Gesehen ist ein Hinweis erst mit „OK“.** Wer vorher die Seite schließt, bekommt ihn wieder.
- **Die Hinweise stehen im Spielstand,** nicht in einer eigenen Einstellung. So kommen sie mit einem neuen Spiel von selbst zurück.
- **Jedes neue Spiel bekommt eine eigene Kennung.** Heute führt das Spiel den Fortschritt aus zwei offenen Tabs zusammen. Ohne Kennung brächte ein alter Tab die gelöschten Sterne zurück.
- **Die Kunden auf dem Startbild stehen etwas höher.** Sonst verdeckt „Story fortsetzen“ ihre Gesichter.

## Risks / Trade-offs

- Der Hinweis zum Schimmel erscheint mitten im Wischen → der Wisch endet, und „OK“ reagiert erst nach 0,4 Sekunden.
- Ein neues Spiel lässt sich nicht rückgängig machen → rote Rückfrage, die sagt, was verloren geht.
