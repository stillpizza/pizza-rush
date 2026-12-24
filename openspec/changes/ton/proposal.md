# Proposal

## Why

Das Spiel ist stumm. Geräusche machen Handgriffe griffiger, und eine Glocke meldet die gewünschte Backstufe, auch wenn die Hand den Ofen verdeckt (Issue #26).

## What Changes

- **Geräusche einer echten Küche** für jeden Handgriff: Teig, Sauce, Wischen, Schneiden je Zutat, Landen, Ofen.
- **Ofenglocke**, sobald eine Pizza die gewünschte Backstufe erreicht, mit eigener Tonhöhe je Ofenplatz. Ein anderes Geräusch meldet eine verkohlte Pizza.
- **Ergebnisse hörbar:** verkauft, mit Trinkgeld, nicht verkauft, verdorben oder überladen, Geld reicht nicht, Spiel vorbei.
- **Ofen im Hintergrund:** leise, nur solange eine Pizza darin liegt.
- **Hintergrundmusik** während des Spiels, leiser als die Geräusche.
- **Zwei Schalter** für Musik und Geräusche auf dem Startbildschirm und am Spielende. Die Wahl bleibt gespeichert.

**Nicht dabei:** bessere Aufnahmen (Issue #27), Lautstärkeregler, Musik, die sich dem Spieltempo anpasst.

## Capabilities

### New Capabilities

- `ton`: Geräusche, Musik und ihre Schalter

### Modified Capabilities

- `geld`: Am Spielende startet ein Tipp auf einen Schalter kein neues Spiel

## Impact

Spielszenen, Start- und Endbild, `docs/stil.md`, `docs/quellen.md`, Unit- und Browser-Tests. Die Spielregeln bleiben gleich.

## Annahmen

- Der Stummmodus des iPhones schaltet auch das Spiel stumm.
- Musik gibt es erst ab Spielbeginn: Browser erlauben Ton erst nach der ersten Berührung.

## Offene Fragen

- Welche Musik und welches Ofengeräusch? Entscheidet die zweite Hörrunde. Fällt die Wahl beim Ofen auf „Still“, entfällt das Ofengeräusch.
