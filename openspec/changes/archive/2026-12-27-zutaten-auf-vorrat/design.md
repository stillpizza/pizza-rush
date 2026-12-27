# Design

## Context

Motivation und Umfang stehen in proposal.md. Die Aufteilung zeigt [skizze.webp](skizze.webp), gezeichnet nach dem Prototyp (Pull Request 38).

## Goals / Non-Goals

**Goals:** Schritt 4 (geschnittene Zutaten) braucht nur neue Bilder, keine neuen Regeln.

**Non-Goals:** Schwierigkeit und Werte abstimmen.

## Decisions

- **Schneiden ist eine Unterseite, keine vierte Station.** So hat es der PO festgelegt. Die Knöpfe unten machen den Schalen und dem Wischen Platz.
- **Schimmel trifft alle Schalen.** Nur die zuletzt getroffene Zutat zu verlieren, wäre kaum zu spüren. Den ganzen Vorrat zu verlieren, wäre zu hart.
- **Volle Zutaten fliegen nicht mehr.** Das füllt am Ende schnell auf, was noch fehlt, ohne dass man danach suchen muss.
- **Das Schild sitzt an der leeren Schale statt als Hinweis über der Pizza.** Dort schaut und tippt man ohnehin, und über der Pizza bleibt es ruhig.
- **Grün auf dem Zettel statt roter Zahlen an den Schalen.** Der Spieler sieht ein Ziel, das er erreichen kann, und jede Information steht nur einmal im Bild.
- **Konto beim Schneiden ausgeblendet.** Dort kostet nichts, und vier Zettel mit Zutaten brauchen die ganze Breite.
- **Eine Zutat sucht sich ihren Platz auf der Pizza selbst.** Das hat der PO für Schritt 4 entschieden, und Zielen kostet nur Zeit.

## Risks / Trade-offs

- [Vier Zettel mit je drei Zutaten sind klein] → Auf dem iPhone prüfen, notfalls Gesicht und Balken verkleinern.
- [Man bleibt beim Schneiden hängen und vergisst den Ofen] → Ofenglocke und grüne Flamme an „Fertig“.
- [Ohne Überladen wird das Belegen leichter] → Falsche und überzählige Zutaten kosten weiter Geld. Rest beim Balancing.
