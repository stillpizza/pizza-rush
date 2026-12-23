# Design

## Context

`Round` geht davon aus, dass immer ein Boden auf den Spalten liegt. Jede Berührung außerhalb einer Pizza im Ofen bewegt ihn.

## Goals / Non-Goals

**Goals:** Ausrollen und Ablegen sind wie Belegen und Backen ohne Browser testbar. Zwei Daumen können gleichzeitig arbeiten.

**Non-Goals:** Mehrere Teige auf der Arbeitsfläche, begrenzter Teigvorrat.

## Decisions

- **Jede Berührung gehört dem Bereich, in dem sie beginnt:** Spalten, Ofen oder Arbeitsfläche. Alternative wäre, nach der aktuellen Position zu gehen. Dann verlöre man die Pizza, sobald der Finger beim Ziehen nach unten rutscht.
- **Der fertige Boden geht beim Verlassen der Arbeitsfläche direkt in die Pizza unter dem Finger über.** Alternative: erst beim Loslassen. Das kostet einen zusätzlichen Griff und bremst das Tempo.
- **Eigene Regeln in `src/core/dough.ts`,** gespeichert wird die Zahl der Tipps. Die Stufe ergibt sich daraus, wie beim Ofen. Alternative wäre, `Round` zu erweitern, das dann drei Aufgaben hätte.
- **Tippen zählt beim Aufsetzen des Fingers,** nicht beim Loslassen. So reagiert der Teig ohne Verzögerung.
- **Die Arbeitsfläche bekommt etwa 130 Pixel am unteren Rand.** Der Pizzaboden rückt etwas nach oben, die Ofenplätze bleiben unverändert. Die Fallzeit von 2,6 Sekunden bleibt. Alternative wäre eine niedrigere Kopfzeile, die braucht aber bald die Bestellung.

## Risks / Trade-offs

- [Ziehen ganz unten kann auf dem iPhone die Systemgeste auslösen] → Abstand zum unteren Rand, der Product Owner prüft es auf dem Gerät.
- [6 Tipps können auf Dauer lästig werden] → Die Zahl steht an einer einzigen Stelle und lässt sich nach dem Test leicht ändern.
