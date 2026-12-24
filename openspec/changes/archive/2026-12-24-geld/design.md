# Design

## Context

Das Spiel bewertet jede Pizza schon mit Fehlern und Backstufe. Es fehlen Beträge, ein Konto und ein Ende.

## Goals / Non-Goals

**Goals:** Sorgfalt lohnt sich, und der Spieler sieht sofort, was ihn etwas kostet.

**Non-Goals:** Ausgewogene Werte. Die Beträge sind Startwerte, das Balancing kommt für alle Schritte gemeinsam.

## Decisions

- **Kosten sofort statt erst beim Abfertigen.** So tut eine falsche Zutat in dem Moment weh, in dem sie landet, und Überladen braucht keine eigene Strafe.
- **Zutaten dürfen ins Minus führen.** Würden sie bei 0 € nicht mehr landen, wäre das schwer zu verstehen. Das Spiel sofort zu beenden, nähme dem Spieler die Pizzen im Ofen weg.
- **Schimmel bekommt keine Extrastrafe.** Der verlorene Boden mit allen Zutaten kostet schon genug.
- **Das Ende kommt erst, wenn nichts mehr in Arbeit ist.** Die letzte Pizza kann das Spiel noch retten, das macht sie spannend.
- **Alle Beträge stehen an einer Stelle im Code.** Dann ändert das Balancing nur Zahlen.
- **Eine Sekunde Sperre vor dem Neustart.** Wer gerade noch tippt, überspringt sonst das Ergebnis.

## Risks / Trade-offs

- [Eine Pizza mit nur einer Zutat bringt immer 6 € Gewinn, eine perfekte 7 bis 11 €. Schnell und schlampig kann sich also lohnen] → Mit den vereinbarten Werten starten und beim Balancing prüfen. Ein Gegenmittel wären 3 € je Fehler.
- [Die Kopfzeile ist voll] → Das Konto steht links direkt unter dem Bestellzettel. Dort fliegt nichts, und rechts bleibt Platz für das Ergebnis.
- [Eine Nummer allein sagt nicht, ob das iPhone noch einen alten Stand zeigt] → Hinter der Versionsnummer steht der kurze Commit, den auch der Test-Link enthält.
