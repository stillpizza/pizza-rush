# Design

## Context

In zwei Hörrunden entstanden berechnete Klänge ohne Aufnahmen (Pull Request #25). Ihr Code wird nicht übernommen, die Klangrezepte schon.

## Goals / Non-Goals

**Goals:** Geräusche ohne spürbare Verzögerung. Jeder Klang lässt sich später einzeln austauschen.

**Non-Goals:** Endgültige Klangqualität (Issue #27).

## Decisions

- **Klangwelt „Echte Küche“** statt Spielautomat oder Musik-Tönen: Wahl des PO in Runde 1. Das Brutzeln störte auf Dauer und klang nach Pfanne, es entfällt.
- **Musik und Ofengeräusch:** Wahl aus Runde 2, wird hier nachgetragen.
- **Klänge beim Bauen als Dateien erzeugen** statt auf dem Handy berechnen. Eine Aufnahme ersetzt später einfach die Datei, und der Start bleibt schnell. Preis: Die Dateien liegen im Repo, ihre Herkunft in `docs/quellen.md`.
- **Web Audio direkt** statt Phasers Tonverwaltung: Wir brauchen nur Abspielen, Schleifen und zwei Lautstärken und steuern selbst, wann Safari den Ton freigibt.
- **Die Spielregeln melden Ereignisse, die Szene spielt sie ab.** So prüfen Unit-Tests ohne Ton, was wann erklingt.
- **Schalter nur auf Start- und Endbild.** Während des Spiels ist kein Platz frei, und dort hilft die Lautstärketaste.

## Risks / Trade-offs

- [Das simulierte Safari unter Windows kann keinen Ton] → Die CI prüft unter Linux, der PO auf dem iPhone.
- [Musik überdeckt die Glocke] → Musik deutlich leiser, auf dem iPhone prüfen.
- [Zusätzliche Dateien verlängern das Laden] → Komprimiert zusammen höchstens 1 MB.
