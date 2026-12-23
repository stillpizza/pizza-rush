# Proposal

## Why

Der Kern von Pizza Rush ist, einen Pizzaboden zwischen fallenden Zutaten hin und her zu bewegen. Dieser Schritt macht ihn spielbar und testet zugleich unseren Entwicklungsprozess von der Idee bis live (Issue #3).

## What Changes

- Tippen oder Leertaste startet das Spiel.
- Vier verschiedene Zutaten fallen in drei Spalten.
- Der Spieler zieht den Pizzaboden mit dem Finger oder bewegt ihn mit den Pfeiltasten.
- Was in der Spalte des Pizzabodens unten ankommt, landet von selbst auf der Pizza.
- Bei mehr als 8 Zutaten ist die Pizza überladen und geht verloren. Danach kommt ein neuer Boden.

**Nicht dabei:** Bestellungen, richtige und falsche Zutaten (Issue #4), Konto und Kosten (Issue #5), steigendes Tempo, Spielende, Sound und fertige Grafik.

## Capabilities

### New Capabilities

- `pizza-belegen`: wie Zutaten fallen, der Pizzaboden sich bewegt und belegt wird

### Modified Capabilities

Keine.

## Impact

Neue Spielregeln in `src/core/`, eine neue Spielszene und neue Texte. Der Startbildschirm lädt zum Starten ein.

## Annahmen

- Das Überladen ist schon dabei, sonst würde die Pizza endlos voller. Nur das Geld fehlt noch.
- Der Pizzaboden zählt immer zur nächstgelegenen Spalte. In der Variante gab es zwischen zwei Spalten eine Lücke, in der nichts landete. Damit hätte man sich vor allem drücken können.
- Tempo und Grenze stammen aus der Variante und sind Startwerte.
