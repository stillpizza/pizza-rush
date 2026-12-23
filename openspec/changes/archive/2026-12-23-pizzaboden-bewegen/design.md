# Design

## Context

Bisher gibt es nur den Startbildschirm. Motivation und Umfang stehen in proposal.md.

## Goals / Non-Goals

**Goals:** Alle Regeln sind ohne Browser testbar, auch Zufall und Zeit.

**Non-Goals:** Eine allgemeine Lösung für beliebig viele Spalten, Level oder Bestellungen.

## Decisions

- **Steuerung: Finger ziehen.** Vom Product Owner aus drei spielbaren Varianten gewählt (Pull Request #6). Verworfen: Spalte antippen und Wischen. Ziehen passt zum Spielkern, weil der Boden ständig in Bewegung ist.
- **Regeln getrennt von der Darstellung** in `src/core/`. Die Szene meldet vergangene Zeit und Zielposition, die Regeln melden, was gelandet ist. Alternative wäre alles in der Szene wie in der Variante: weniger Dateien, aber nur im Browser prüfbar.
- **Zufall wird von außen übergeben.** So legen Tests fest, welche Zutat wo fällt. Alternative wäre fester Zufall im Code, dann wären Tests unzuverlässig.
- **Nächstgelegene Spalte statt Berührung der Bilder.** Es gibt keine Lücke zwischen den Spalten, und die Regel bleibt gleich, wenn sich Grafiken ändern.
- **Emoji als Platzhalter** für Zutaten, bis die Bilder aus `/assets` kommen. Alternative wären gezeichnete Formen: mehr Aufwand für etwas, das ersetzt wird.

## Risks / Trade-offs

- [Der Finger verdeckt den Pizzaboden] → Der Finger darf auf jeder Höhe liegen, der Product Owner prüft es auf dem iPhone.
- [Langsames Bild nach einer Unterbrechung lässt die Zeit springen] → Ein Zeitschritt ist auf 50 Millisekunden begrenzt.
