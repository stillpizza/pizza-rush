# Proposal

## Why

Das Kreisen beim Ausrollen und bei der Tomatensauce macht keinen Spaß und dauert zu lange (Issue #15). Eine Pizza soll wieder mit wenigen, schnellen Handgriffen entstehen.

## What Changes

- **Ausrollen:** wieder durch Antippen, halb nach 3 und vollständig nach 6 Tipps.
- **Sauce:** Der Spieler zieht die Kelle von der Dose zum Teig. Sobald sie ihn erreicht, ist die Sauce fertig verteilt.
- **Ofen:** Hinausschieben oder doppelt antippen, beides fertigt die Pizza ab. Der blinkende Pfeil bleibt.
- **BREAKING:** Kreisen entfällt.

**Nicht dabei:** Bestellungen (Issue #4), Geld (Issue #5), fertige Grafik, Sound.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `teig-ausrollen`: Antippen statt Kreisen, Sauce in einem Zug
- `pizza-backen`: Abfertigen auch durch doppeltes Antippen

## Impact

Teigregeln in `src/core/`, Arbeitsfläche und Ofen in `src/scenes/`. Die Kreiserkennung wird gelöscht.

## Annahmen

- Sauce kommt nur auf vollständig ausgerollten Teig.
- Der Spieler muss die Kelle nicht loslassen, Berühren genügt. Danach kehrt sie beim Loslassen in die Dose zurück.
- Für das doppelte Antippen gelten wieder 0,4 Sekunden, am Desktop wirkt ein Doppelklick.
