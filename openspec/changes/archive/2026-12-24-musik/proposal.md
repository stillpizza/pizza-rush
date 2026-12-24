# Proposal

## Why

Dem Spiel fehlt eine Hintergrundmusik (Issue #29). Der PO hat dafür mit ElevenLabs ein fröhliches Stück erzeugt.

## What Changes

- **Musik während des Spiels:** Sie beginnt mit dem Spiel und wiederholt sich ohne hörbare Lücke, bis das Spiel vorbei ist.
- **Leiser als die Geräusche**, damit Ofenglocke und Handgriffe gut zu hören bleiben.
- **Ruhe am Spielende:** Die Musik blendet aus, damit der Schlussklang wirkt. Ein neues Spiel beginnt mit dem Anfang des Stücks.
- **Eigener Schalter** unter dem für die Geräusche, auf Startbildschirm und Endbild. Beide sind unabhängig, die Wahl bleibt gespeichert.

**Nicht dabei:** mehrere Stücke, schnellere Musik bei Zeitdruck, Lautstärkeregler, Schalter während des Spiels, bessere Geräusche (Issue #27).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `ton`: Hintergrundmusik mit eigenem Schalter, auch sie verstummt beim App-Wechsel
- `geld`: Am Spielende startet auch ein Tipp auf den Musikschalter kein neues Spiel

## Impact

Tonausgabe, Schalter, Start-, Spiel- und Endbild, Texte, `docs/quellen.md`, Unit- und Browser-Tests. Das Spiel lädt rund 1,1 MB mehr, startet aber, ohne darauf zu warten.

## Annahmen

- Musik ist anfangs an.
- Der Stummmodus des iPhones schaltet auch die Musik stumm.

## Offene Fragen

- Gefällt das Stück im Spiel?
- Welche Lautstärke: leise, mittel oder laut?
