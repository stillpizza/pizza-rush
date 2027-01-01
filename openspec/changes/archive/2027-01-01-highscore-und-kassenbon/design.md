# Design

## Context

Der PO hat in zwei Runden Varianten verglichen (Pull Request 158) und das Tempo anhand von Zahlen aus dem Simulator festgelegt (Issue 108).

## Goals / Non-Goals

**Goals:** Jedes endlose Spiel endet von selbst, nach etwa 10 bis 20 Minuten, und lädt zum nächsten Versuch ein.

**Non-Goals:** Ergebnisse zwischen Geräten oder Spielern vergleichen.

## Decisions

- **Kassenbon für alle Ergebnisse.** Die Tafel aus der Story und eine Rangliste standen zur Wahl. Ein gemeinsamer Baustein für beide Spielarten ersetzt Endbild und Tagesabschluss.
- **Schild unter „Pizza Rush“, das Neon pulsiert.** Ein Knopf oben links, ein Bon am Truck und ein Wechsel aus Pink und Gelb standen zur Wahl. Das Schild ist die einzige Ausnahme von „Nichts blinkt“ und „Pink nie Bedienung“ in `docs/stil.md`.
- **Einzelheiten und Top 5 auf einer Tafel.** Aufklappbare Plätze standen zur Wahl.
- **Das Tempo wird ab 11 Sekunden Abstand kaum noch schneller.** Dort kommt im Simulator auch ein schneller Spieler nicht mehr mit. Gedachte Spieler schaffen im Mittel 13 (neu), 40 (geübt) und 66 (schnell) Pizzen.
- **Eigener Platz im Speicher für den Highscore.** So kann „Neues Spiel“ ihn nicht mitlöschen.

## Risks / Trade-offs

- Die gedachten Spieler sind geschätzt → Die Zahlen stehen an einer Stelle und lassen sich nach dem Test leicht ändern.
- Ein Spiel endet auch, wenn noch Pizzen in Arbeit sind → Die Anzeige am Tresen warnt vorher.
