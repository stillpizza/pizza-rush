# Proposal

## Why

Beim Slicen landet heute jeder Treffer sofort auf der Pizza, auch ein versehentlicher, und die freie Fläche ist klein. Auf einer eigenen Seite kann man schneiden, ohne dass etwas im Weg ist, und belegt die Pizza danach in Ruhe (Issue #51).

## What Changes

- **Eigene Seite zum Schneiden**, erreichbar über „Mehr Zutaten“ beim Zubereiten. Treffer füllen Schalen, höchstens 8 Portionen je Zutat.
- **Mehrere in einem Zug** bringen Extra-Portionen.
- **Schimmel** kostet eine Portion aus jeder Schale statt der ganzen Pizza.
- **Belegen aus den Schalen:** ziehen oder doppelt antippen.
- **Leere Schalen** tragen ein gelbes Schild „Schneiden“, ein Tipp darauf genügt (#39).
- **Zettel beim Schneiden** zeigen, was für alle offenen Pizzen fehlt, und werden grün, wenn der Vorrat reicht (#43).
- **Kein Überladen mehr:** Nach 8 Portionen passt nichts mehr drauf, die Pizza bleibt heil.

**Nicht dabei:** Station „Fertig“ (#41), geschnittene Zutaten auf der Pizza (#45), neue Zutaten (#46), endgültige Werte (#19).

## Capabilities

### New Capabilities

- `zutaten-schneiden`: Seite, Flug, Treffer, Schimmel, Vorrat

### Modified Capabilities

- `pizza-belegen`: aus Schalen statt im Flug
- `bestellung`: Zettel beim Schneiden
- `stationen`, `teig-ausrollen`, `pizza-backen`, `geld`, `ton`: Folgen daraus

## Impact

Spielregeln, Ansicht „Zubereiten“, Zettelleiste, Tests, `docs/spielidee.md`.

## Annahmen

- Jedes Spiel beginnt mit 4 Portionen je Zutat.
- Schneiden ist kostenlos. Bezahlt wird wie bisher, was auf der Pizza landet.

## Offene Frage

- Soll das Überladen wirklich wegfallen? Empfehlung: ja, denn niemand legt aus Versehen neun Portionen auf.
