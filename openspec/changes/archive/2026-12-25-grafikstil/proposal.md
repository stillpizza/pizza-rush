# Proposal

## Why

Das Spiel zeigt noch Emojis und einfache Flächen als Platzhalter. Der Product Owner hat drei spielbare Stile verglichen und C, „Plastisch“, gewählt.

## What Changes

- Alle Teile des Spiels erscheinen im gewählten Stil: weiches Licht, runde glänzende Zutaten, warme Backstube mit Steinofen, Holz und Marmor.
- Titel, Knöpfe und Beschriftungen bekommen die runde Schrift Fredoka.
- Auf dem iPhone ist das Bild so scharf, wie der Bildschirm es erlaubt.

Nicht dazu gehört:

- andere Objekte oder eine andere Anordnung. Darüber sprechen wir danach.
- Änderungen an Regeln, Texten, Bedienung, Geräuschen oder Musik.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

Keine. Die Specs beschreiben, was das Spiel tut, nicht, wie es gemalt ist. Kein Scenario ändert sich, deshalb steht `skip_specs: true` in `.openspec.yaml`. Die Stilregeln stehen in `docs/stil.md`.

## Impact

- Darstellung in `src/scenes/`, neue Bilder in `src/images/`, neue Abhängigkeit `@fontsource/fredoka` (freie Lizenz OFL-1.1)
- `docs/stil.md` und `docs/quellen.md`
- Das iPhone zeichnet mehr Bildpunkte als bisher. Ob es dort flüssig läuft, prüft der Product Owner.
