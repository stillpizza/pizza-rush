---
name: varianten
description: Baut 2-3 spielbare Wegwerf-Varianten für eine Geschmacksfrage (Optik, Spielgefühl, Texte, Sound) und stellt sie als Vorschau-Link fürs iPhone bereit. Nutzen bei „/varianten <Frage>“ und bevor etwas umgesetzt wird, dessen Ergebnis am Geschmack des PO hängt.
---

# /varianten

Ziel: Der PO spielt und wählt, statt eine Beschreibung zu beurteilen.

0. Hat der PO noch nicht gesagt, wie er es sich vorstellt? Erst offen danach fragen. Beschreibt er etwas Eigenes, ist das eine der Varianten oder der einzige Prototyp.
1. **Eine Frage** festlegen, zum Beispiel „Wie fühlt sich ein Treffer an?“. Alles andere bleibt in allen Varianten gleich.
2. Branch `varianten/<thema>` von `main`. Je Variante ein Ordner `varianten/<a|b|c>/index.html`, dazu `varianten/index.html` mit einem großen Knopf und einem Satz je Variante. Zurück-Link in jeder Variante.
3. Die Varianten müssen sich **deutlich** unterscheiden, keine drei Abstufungen derselben Idee. Code darf schnell und unsauber sein: keine Tests, keine Specs. Er wird nie übernommen.
4. Im eingebauten Browser in Handygröße kurz prüfen, dass jede Variante läuft.
5. Entwurfs-Pull-Request mit Titel „Varianten: <Frage>“ anlegen. Sobald die Vorschau steht, dem PO den Link `https://stillpizza.github.io/pizza-rush/vorschau/pr-<Nummer>/varianten/` geben und fragen, welche Variante gewinnt und was daran stört.
6. Entscheidung mit Begründung festhalten: allgemeingültige Stilregeln in `docs/stil.md`, alles zum Feature in `design.md` des Changes. Mischungen sind erlaubt, bei Unklarheit eine zweite Runde.
7. Pull Request ohne Merge schließen, Branch löschen.
