# Proposal

## Why

Auf dem Weg zum Ofen fielen weitere Zutaten auf die fertige Pizza, das störte den Fluss (Issue #18). Beim Ausprobieren von drei Varianten hat das Slicen im Flug am meisten Spaß gemacht. Es ersetzt das Auffangen.

## What Changes

- **BREAKING Belegen:** Der Boden bleibt auf der Arbeitsfläche. Zutaten fliegen in Bögen, der Spieler wischt durch sie, und sie fallen auf die Pizza.
- **Schimmel:** Selten fliegt Schimmel mit. Wer ihn trifft, verliert die Pizza.
- **Ruhiger als in der ersten Runde:** Zutaten fliegen langsamer, es sind weniger, und Schimmel kommt seltener.
- **Ofen quer:** Er liegt über der Arbeitsfläche, die Zutaten fliegen über die ganze Breite.
- **Pizzaschaufel:** Ein Tipp oder die Leertaste bringt die Pizza in den Ofen.
- **Abfertigen:** Nach oben schieben statt nach rechts, doppelt antippen wie bisher.

**Nicht dabei:** Geld (Vorschlag liegt bereit und wird danach angepasst), Balancing, steigender Schwierigkeitsgrad, fertige Grafik, Sound.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pizza-belegen`: Fliegen, Slicen und Schimmel statt Spalten und Auffangen
- `pizza-backen`: Schaufel, Ofen quer, Abfertigen nach oben
- `teig-ausrollen`: Der Boden bleibt liegen
- `bestellung`: Schaufel, nur ein Ergebnis zugleich

## Impact

Spielregeln in `src/core/round.ts`, Spielszene und fast alle Browser-Tests.

## Annahmen

- Am Desktop wischt man mit gedrückter Maustaste, die Pfeiltasten entfallen.
- Ohne fertigen Boden schadet Schimmel nicht.
