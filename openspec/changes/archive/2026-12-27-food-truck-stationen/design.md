# Design

## Context

Motivation und Umfang stehen in proposal.md. Aussehen und Aufteilung zeigt [skizze.webp](skizze.webp), selbst gezeichnet auf Grundlage des Prototyps (Pull Request 38).

## Goals / Non-Goals

**Goals:** Jeder Stationswechsel ist sofort da. Schritt 2 und 3 passen ohne Umbau dazu.

**Non-Goals:** Code aus dem Prototyp übernehmen.

## Decisions

- **Phaser bleibt, eine Szene mit drei Ansichten.** Eigene Szenen je Station müssten Spielstand und Ton übergeben. So läuft alles weiter, und der Wechsel blendet nur um.
- **Spielfeld 393 × 659 statt 390 × 844 Punkte.** So groß ist die Fläche im iPhone-Browser. Bisher wurde alles auf 78 % verkleinert.
- **Zwei feste Felder am Tresen statt eines Umschalters.** Man sieht beide Aufgaben zugleich und braucht keinen Tipp zum Wechseln. Gelb heißt annehmen, Grün heißt Geld.
- **Im Ofen bleiben alle Zettel klein.** Der Tacho zeigt den Wunsch schon an der Pizza, und jede Information steht nur einmal im Bild.
- **Fortlaufende Nummern statt fünf fester.** Im Prototyp hing eine neue Nummer 1 rechts neben 2 und 3 und wirkte wie die älteste.
- **Zufriedenheit als eine Uhr je Kunde.** Getrennte Uhren fürs Warten, Backen und Abholen wären genauer, aber schwer zu durchschauen.
- **Kein Zähler „Beladen“ mehr.** Der Zettel zählt schon mit.

## Risks / Trade-offs

- [Größter Umbau bisher, fast alle Browser-Tests ändern sich] → Erst die Regeln mit Unit-Tests, dann Station für Station.
- [Die freie Fläche zum Slicen ist kleiner] → Wurfhöhen anpassen, auf dem iPhone prüfen. Schritt 2 macht daraus eine ganze Seite.
- [Straße und Kunden kosten Bildrate] → Hintergrund als ein Bild, nur die sichtbare Station zeichnen.
