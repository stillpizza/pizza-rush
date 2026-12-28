# Design

## Context

Acht Zutaten passen nicht nebeneinander. Vor diesem Konzept hat der PO unter anderem abgelehnt: feste Tageskarte, schmalere Schalen, zwei Schubladen, Laufband. Die zwei Schritte sind seine Idee, gespielt als Prototyp im Entwurfs-PR #65.

## Goals / Non-Goals

**Goals:** mehr Auswahl bei gleich ruhigem Bildschirm, große Schalen, große Pizza.
**Non-Goals:** neue Handgriffe, neue Preise.

## Decisions

- **Automatisch weiter statt Knopf.** Nach der Sauce gibt es nur einen sinnvollen nächsten Schritt. Ein Knopf wäre ein Tipp mehr je Pizza.
- **Auswahl passend zur Bestellung statt fest.** So reichen vier große Schalen auch für weitere Zutaten. Die falschen dazwischen lassen Fehler zu, und das soll so sein.
- **Die Pizza behält ihre Bestellung ab der Sauce.** Sonst würden die Schalen mitten im Belegen wechseln, wenn eine ältere Pizza verbrennt.
- **Zettel zeigt, wonach man gerade greift.** Verglichen wurden drei Fassungen: A Zettel passt sich dem Schritt an, B beides in einem Symbol, C ganze Zutat am Schild der Schale. Bei A vergleicht man immer zwei gleiche Bilder. B ist auf dem Zettel zu klein, C macht den Bildschirm voller.
- **Fehlendes ist jeder zweite Wurf.** Bei 7 von 10 flog im Prototyp zu oft dasselbe gleichzeitig.
- **Spielregeln neu bauen, Bilder übernehmen.** Der Prototyp ist Wegwerf-Code. Seine Zeichnungen und Maße sind geprüft und dienen als Vorlage.

## Risks / Trade-offs

- Doppelt so viele Bilder beim Start → Ladezeit vorher und nachher messen, sonst später malen.
- Klänge dürfen zusammen höchstens 1 MB groß sein, etwa 75 kB sind frei → neue Klänge kurz halten.
- Wechselnde Plätze kosten Zeit beim Suchen → Testauftrag an den PO.
