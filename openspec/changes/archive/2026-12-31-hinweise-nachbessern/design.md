# Design

## Context

Beide Änderungen hat der PO nach dem Test auf dem iPhone selbst beschrieben. Der Entwurf zeigt sie bewegt im echten Spiel.

## Goals / Non-Goals

**Goals:** Der erste Griff daneben bleibt ohne Folgen. Das Bild erklärt den langen Wisch auch ohne Text.
**Non-Goals:** eine dauerhafte Sperre für falsche Zutaten.

## Decisions

- **Die Portion geht zurück, statt nach „OK“ doch zu landen.** Nur so kann der Spieler den Fehler noch vermeiden. Das ersetzt die Entscheidung aus 0.25.0, sofort nach dem Landen zu warnen.
- **„+1“ und „+2“ beim langen Wisch, nicht nur „+2“.** Zusammen sind es drei Portionen. Eine einzelne „+2“ für beide sähe aus, als lohne sich der lange Wisch nicht.
- **Die Wischspur bleibt stehen, bis die Bewegung neu beginnt.** Sonst wäre nach dem Wisch nicht mehr zu sehen, dass Pilz und Zwiebel zusammengehören.
- **Die Spur ist gelb.** Die weiße aus dem Spiel wäre auf der hellen Tafel nicht zu sehen.

## Risks / Trade-offs

- Das Spiel steht still, solange der Hinweis zu sehen ist → die Bewegung braucht eine eigene Uhr und läuft nach vergangener Zeit.
