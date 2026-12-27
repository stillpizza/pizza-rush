# Design

## Context

Motivation und Umfang stehen in proposal.md. Die Aufteilung zeigt [skizze.webp](skizze.webp), gezeichnet nach dem Prototyp (Pull Request 38).

## Goals / Non-Goals

**Goals:** Schritt 4 (geschnittene Zutaten) braucht nur neue Bilder für die große Pizza.

**Non-Goals:** Schwierigkeit und Werte abstimmen.

## Decisions

- **Schnitte rasten an der Markierung ein.** Der Prototyp bewertete den Winkel. Auf dem Handy verdeckt aber der Finger die Stelle, und Abzüge würden zufällig wirken. Der Winkel lässt sich später immer noch bewerten.
- **Markierungen gedreht statt Pizza verkleinert.** Der oberste Schnitt beginnt damit weiter weg von den Zetteln, und die Pizza bleibt groß.
- **Einpacken geht jederzeit.** Das hat der PO bei der Freigabe entschieden. Fehlende Schnitte sind ein Fehler wie ein vergessenes Extra. Sie kosten einmal 2 $, egal wie viele fehlen, damit 8 Stücke nicht riskanter sind als 4.
- **Knopf „Einpacken“ statt nur ein Karton zum Antippen.** So sieht der wichtigste Knopf auf jeder Station gleich aus.
- **Extras ohne Vorrat.** Noch eine Schale zum Nachfüllen würde nur aufhalten.
- **Kunden bekommen ein freies Aussehen statt eines festen der Reihe nach.** Sonst stünden bei acht Kunden manchmal zwei gleiche am Tresen.
- **Hintere Kunden kleiner und versetzt.** Acht gleich große passen nicht nebeneinander. Die Nummer hilft beim Zuordnen.

## Risks / Trade-offs

- [Acht Kunden wirken voll] → Lücke in der Mitte, auf dem iPhone prüfen.
- [Vier Knöpfe unten sind schmaler] → Noch 94 Punkte breit, gut doppelt so viel wie nötig.
- [Mehr Arbeit je Pizza bei gleicher Geduld] → Beobachten, Werte beim Balancing.
