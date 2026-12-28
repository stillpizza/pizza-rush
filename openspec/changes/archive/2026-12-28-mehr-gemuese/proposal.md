# Proposal

## Why

Mit den zwei Schritten beim Zubereiten ist Platz für mehr Auswahl (Issue #46). Neu dazu kommt ab jetzt nur noch Gemüse, und als zweiter Käse vorerst nur Mozzarella.

## What Changes

- **Drei neue Gemüse:** Mais, schwarze Oliven und Aubergine, jedes mit eigenem Schneidegeräusch. Mais und Oliven liegen einzeln über die ganze Pizza verstreut.
- **Mozzarella:** Er liegt in Scheiben auf der Pizza und schmilzt zu weißen Fladen mit braunen Flecken. Der bisherige Käse bleibt gerieben und gelb.
- **Eine Bestellung, ein Käse:** Wie bisher wünschen etwa 8 von 10 Kunden Käse, jetzt je zur Hälfte den geriebenen oder Mozzarella, nie beide.
- **Weniger Vorrat am Anfang:** Ein Spiel beginnt mit 3 statt 4 Portionen je Zutat. Sonst müsste man bei zwölf Zutaten deutlich seltener schneiden als heute.

So sieht es aus: [uebersicht.jpg](uebersicht.jpg)

**Nicht dabei:** Schinken und weitere Käsesorten, Kapern (zu klein zum Schneiden), Öle und Gewürze (#47), Verhalten bei vollem Vorrat (#66), Preise und Balancing (#19).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `bestellung`: zwölf Zutaten, eine von zwei Käsesorten
- `zutaten-schneiden`: zwölf Zutaten, 3 Portionen zum Start
- `pizza-aussehen`: neue Zutaten geschnitten, Mozzarella schmilzt anders als Käse
- `ton`: zwölf Schneidegeräusche

## Impact

Zutaten und Bestellung, Pizza-Maler, Bilder, Klänge, Ladezeit beim Start, Tests, Dokumente.

## Annahmen

- Alles Neue kostet und bringt so viel wie die anderen Zutaten.
- Speck und Salami bleiben.
- Die Pizza bleibt bei zwei oder drei verschiedenen Zutaten.
