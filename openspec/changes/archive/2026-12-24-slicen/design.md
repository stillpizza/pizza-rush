# Design

## Context

Gespielt wurden drei Varianten: A Auffangen mit Schaufel, B Slicen in Spalten, C Slicen im Flug. Gewonnen hat C.

## Goals / Non-Goals

**Goals:** Aktives Belegen ohne Transportweg, das auf dem Handy übersichtlich bleibt.

**Non-Goals:** Endgültige Werte. Tempo und Mengen stimmen wir beim Balancing ab.

## Decisions

- **Weniger und langsamer als in der ersten Runde.** Zugleich zu sehen sind im Schnitt 2,9 statt 4,3 Zutaten, und sie überlappen 8 % statt 38 % der Zeit. Würfe wechseln zwischen links und rechts.
- **Schimmel nach 6 bis 10 Zutaten statt nach reinem Zufall.** Reiner Zufall häuft ihn manchmal, genau das hat gestört.
- **Schimmel kostet die ganze Pizza.** Er ersetzt das Ausweichen als Risiko. Ein einzelner Fehler auf dem Zettel wäre zu harmlos.
- **Ofen quer statt senkrecht.** Die Fläche wird ein Drittel breiter, dafür niedriger. Breite hilft mehr, weil sich weniger überlagert.
- **Abfertigen nach oben.** Nach rechts läge die nächste Pizza oder die Schaufel im Weg. Oben wartet der Kunde mit dem Zettel.
- **Nur Bewegung schneidet.** Sonst wäre ein liegender Finger ein Dauerfänger.

## Risks / Trade-offs

- [Beim Wischen verdeckt die Hand den Ofen] → Der Product Owner prüft es auf dem iPhone. Hilfsweise bekommt der Ofen später einen Ton.
- [Slicen ist zu leicht, weil nichts von selbst landet] → Schimmel jetzt, Zeitdruck später beim Balancing.
- [Wischen vom linken Rand löst in Safari „Zurück“ aus] → Zutaten bleiben 50 Punkte vom Rand entfernt.
