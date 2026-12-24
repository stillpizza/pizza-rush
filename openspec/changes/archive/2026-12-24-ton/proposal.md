# Proposal

## Why

Das Spiel ist stumm. Geräusche machen Handgriffe griffiger, und eine Glocke meldet die gewünschte Backstufe, auch wenn die Hand den Ofen verdeckt (Issue #26).

## What Changes

- **Geräusche einer echten Küche** für jeden Handgriff: Teig, Sauce, Wischen, Schneiden je Zutat, Landen, Ofen.
- **Ofenglocke**, sobald eine Pizza die gewünschte Backstufe erreicht, mit eigener Tonhöhe je Ofenplatz. Ein anderes Geräusch meldet eine verkohlte Pizza.
- **Ergebnisse hörbar:** verkauft, mit Trinkgeld, nicht verkauft, verdorben oder überladen, Geld reicht nicht, Spiel vorbei.
- **Schalter** für die Geräusche auf dem Startbildschirm und am Spielende. Die Wahl bleibt gespeichert.

**Nicht dabei:** Hintergrundmusik samt eigenem Schalter (folgt als eigener Change, sobald ein Stück gewählt ist), Dauergeräusch des Ofens, bessere Aufnahmen (Issue #27), Lautstärkeregler.

## Capabilities

### New Capabilities

- `ton`: Geräusche und ihr Schalter

### Modified Capabilities

- `geld`: Am Spielende startet ein Tipp auf den Schalter kein neues Spiel

## Impact

Spielregeln melden Ereignisse, verhalten sich aber gleich. Dazu Spielszenen, Start- und Endbild, `docs/stil.md`, `docs/quellen.md`, Unit- und Browser-Tests.

## Annahmen

- Der Stummmodus des iPhones schaltet auch das Spiel stumm.
- Weil weder das alte noch die neuen Ofengeräusche gefielen, bleibt der Ofen zwischen Klappe und Glocke still.
