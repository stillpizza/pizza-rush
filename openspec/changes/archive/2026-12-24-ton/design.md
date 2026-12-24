# Design

## Context

In zwei Hörrunden entstanden berechnete Klänge ohne Aufnahmen (Pull Request #25).

## Goals / Non-Goals

**Goals:** Geräusche ohne spürbare Verzögerung. Jeder Klang lässt sich später einzeln austauschen.

**Non-Goals:** Endgültige Klangqualität (Issue #27), Musik.

## Decisions

- **Klangwelt „Echte Küche“** statt Spielautomat oder Musik-Tönen: Wahl des PO in Runde 1. Alle Geräusche bleiben genau wie dort.
- **Kein Dauergeräusch vom Ofen.** Das Brutzeln aus Runde 1 klang nach Fritteuse, Holz- und Elektroofen aus Runde 2 gefielen auch nicht.
- **Musik später.** Keines der drei berechneten Stücke gefiel. Der PO erzeugt sie mit einer Musik-KI. Die Geräusche warten nicht darauf.
- **Fertige Dateien** statt Berechnung auf dem Handy. Eine Aufnahme ersetzt später einfach die Datei. Die Dateien sind die Klänge aus Runde 1, ihre Rezepte stehen in Pull Request #25.
- **Web Audio direkt** statt Phasers Tonverwaltung: Wir brauchen nur Abspielen und steuern selbst, wann Safari den Ton freigibt.
- **Die Spielregeln melden Ereignisse, die Szene spielt sie ab.** So prüfen Unit-Tests ohne Ton, was wann erklingt.
- **Schalter nur auf Start- und Endbild.** Während des Spiels ist kein Platz frei, und dort hilft die Lautstärketaste.

## Risks / Trade-offs

- [Das simulierte Safari unter Windows kann keinen Ton] → Die CI prüft unter Linux, der PO auf dem iPhone.
- [Zusätzliche Dateien verlängern das Laden] → Zusammen höchstens 1 MB, das Spiel startet auch ohne sie.
