# Proposal

## Why

Vier Zutaten sind schnell durchgespielt. Mehr passen nicht auf den Bildschirm, solange Teig, Sauce und alle Schalen gleichzeitig zu sehen sind (Issue #64).

## What Changes

- **Zwei Schritte beim Zubereiten:** erst Teig und Sauce, dann belegen. Nach der Sauce geht es von selbst weiter, ohne Knopf. Die Pizza liegt oben und ist größer.
- **Vier neue Zutaten:** Salami, Paprika, Zwiebel und Brokkoli, jede mit eigenem Schneidegeräusch.
- **Vier Schalen je Pizza:** alles Bestellte ist dabei, der Rest ist falsch, die Plätze sind gemischt.
- **Schneiden ohne Schalen:** Was auf den Zetteln fehlt, fliegt am häufigsten. Der neue Vorrat steht am Treffer.
- **Zettel passen sich an:** Beim Schneiden zeigen sie ganze Zutaten, sonst geschnittene.

So sieht es aus: [uebersicht.jpg](uebersicht.jpg)

**Nicht dabei:** Käsesorten, Schinken und Kapern (#46), Öle und Gewürze (#47), Verhalten bei vollem Vorrat (#66), Preise und Balancing (#19).

## Capabilities

### New Capabilities

- `zubereiten`: die zwei Schritte, der Übergang und die Auswahl der Schalen

### Modified Capabilities

- `bestellung`: acht Zutaten, Käse meistens dabei, Symbole auf dem Zettel
- `teig-ausrollen`: neue Plätze für Teig und Sauce
- `pizza-belegen`: Schalen erst nach der Sauce
- `zutaten-schneiden`: ohne Schalen, Fehlendes öfter
- `pizza-aussehen`: neue Zutaten geschnitten
- `ton`: acht Schneidegeräusche

## Impact

Spielregeln, Ansichten, Pizza-Maler, Bilder, Klänge, Tests, Dokumente.

## Annahmen

- Auch am Tresen sind bestellte Zutaten geschnitten. Ganz sieht man sie nur beim Schneiden.
- Jede Zutat startet wie heute mit 4 Portionen.
- Ohne Schalen entfällt beim Schneiden das Geräusch vom Landen.
