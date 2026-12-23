---
name: assets
description: Erstellt Bild-Prompts für ChatGPT und bereitet die gelieferten Bilder fürs Spiel auf (Transparenz prüfen, zuschneiden, verkleinern, Herkunft eintragen). Nutzen bei „/assets <Motiv>“, wenn neue Grafiken gebraucht werden oder der PO Bilddateien liefert.
---

# /assets

## Prompts liefern
- Stil aus `docs/stil.md` übernehmen. Fehlt er, erst `/varianten` zur Optik.
- Der PO arbeitet in einem ChatGPT-Projekt „Pizza Rush“ und hängt an jeden Prompt das Stil-Referenzbild an, damit alles zusammenpasst.
- Je Motiv ein kopierfertiger Prompt in einem eigenen Codeblock: Motiv, Blickwinkel, Stil, Umrisslinie, Licht, „ein einzelnes Objekt, mittig, mit Rand, kein Text, kein Schatten auf dem Boden, transparenter Hintergrund, PNG, 1024×1024“.
- Zutaten müssen auf dem Handy bei etwa 64 px sofort unterscheidbar sein: über Umriss **und** Farbe.
- Keine Marken, bekannten Figuren oder Stile lebender Künstler.

## Bilder aufbereiten
1. Rohbilder liegen in `assets/roh/` (nicht im Repo).
2. `npm run bild -- assets/roh/<datei>.png <name> --max=<doppelte Anzeigegröße>`, bei Hintergründen zusätzlich `--deckend`.
3. Ergebnis bei Anzeigegröße neben den vorhandenen Grafiken ansehen. Passt der Stil nicht, neuen Prompt vorschlagen statt nachzubessern.
4. Zeile in `docs/quellen.md` ergänzen.
