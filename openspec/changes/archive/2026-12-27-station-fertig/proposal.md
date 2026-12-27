# Proposal

## Why

Nach dem Backen fehlt der letzte Handgriff: Die Pizza steht sofort am Tresen. Und wer bestellt hat, verschwindet, bis die Pizza fertig ist. Das wirkt, als käme jemand anderes zurück (Issue #54).

## What Changes

- **Vierte Station „Fertig“:** Pizza in 4, 6 oder 8 Stücke schneiden, Extra auflegen, einpacken.
- **Kunden wünschen** Stücke und meistens ein Extra: Basilikum, Rucola oder Parmesan.
- **Schneiden ohne Zettel im Weg:** keine senkrechten Schnitte, Wische öffnen keine Details (#41).
- **Kunden bleiben am Tresen:** links neue, rechts wartende mit ihrer Nummer (#53).

**Nicht dabei:** geschnittene Zutaten auf der Pizza (#45), Öle, Chili und Oregano (#47), endgültige Werte (#19).

## Capabilities

### New Capabilities

- `pizza-fertigmachen`: schneiden, Extra, einpacken

### Modified Capabilities

- `stationen`: vierter Knopf
- `bestellung`: Stücke, Extra, Zettel an der neuen Station
- `tresen`: wartende Kunden, Extra auf der Rechnung
- `pizza-backen`, `pizza-belegen`, `geld`, `ton`: Folgen daraus

## Impact

Spielregeln, neue Ansicht, Tresen, Knöpfe unten, Zettelleiste, Tests, `docs/spielidee.md`.

## Annahmen

- Ein Extra zählt wie eine Zutat: Es kostet 1 $ und bringt 2 $. Fehlt es oder ist es falsch, kostet das je 2 $.
- Einpacken geht immer. Eine nicht fertig geschnittene Pizza bringt 2 $ weniger.
- Die Geduld der Kunden bleibt bei 180 Sekunden.
- Schiefes Schneiden kostet nichts. Der Schnitt rastet an der Markierung ein.
