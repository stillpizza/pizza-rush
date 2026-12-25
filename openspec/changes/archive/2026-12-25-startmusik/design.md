# Design

## Context

Safari und Chrome geben Ton erst nach einer Berührung frei. Diese Sperre lässt sich nicht umgehen.

## Goals / Non-Goals

**Goals:** Musik so früh, wie der Browser es erlaubt.

**Non-Goals:** Ladebildschirm, Menü mit mehreren Seiten.

## Decisions

- **Berührung zum Öffnen** statt eines „Spielen“-Knopfs auf dem Startbildschirm: Mit einem Knopf bliebe es still, bis der Spieler ihn drückt, und dann ist der Startbildschirm schon vorbei.
- **Nur solange nötig:** Der Hinweis hängt daran, ob die Tonausgabe wirklich läuft. In einer App entfällt er dadurch von selbst.
- **Jede Berührung öffnet**, auch wenn der Ton danach ausbleibt. Ein Tonfehler darf nie das Spiel aussperren.
- **Musik läuft über den Szenenwechsel weiter**, statt mit jedem Spiel neu zu beginnen. Nur nach dem Spielende beginnt sie von vorn.

## Risks / Trade-offs

- [Eine Berührung mehr bei jedem Öffnen] → Nicht bei jedem neuen Spiel, und nicht bei ausgeschalteter Musik.
