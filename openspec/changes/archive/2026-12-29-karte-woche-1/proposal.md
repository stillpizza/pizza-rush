# Proposal

## Why

Jeder Arbeitstag ist bisher gleich, und die Sterne sind nach dem Schließen weg. Es fehlt ein Grund weiterzuspielen (Issue #87, zweiter Schritt der Story).

## What Changes

- **Karte:** „Story“ öffnet eine Straßenkarte mit den sieben Tagen aus Woche 1. Sie zeigt, was geschafft, offen und noch zu ist.
- **Tageskarte:** Ein Tipp auf einen offenen Tag zeigt Ort, Kundenzahl und die Ziele für die Sterne.
- **Fahrt:** Nach „Losfahren“ fährt der Food Truck dorthin, dann beginnt der Tag.
- **Kunden:** Von Montag bis Sonntag kommen 5, 6, 6, 7, 8, 8 und 10. Die Ziele für die Sterne wachsen mit.
- **Fortschritt:** Schon ein Stern öffnet den nächsten Tag. Das beste Ergebnis bleibt auf dem Gerät gespeichert.
- **Rückweg:** Tagesabschluss und „Spiel beenden“ führen am Arbeitstag zur Karte.

**Nicht dabei:** Zutaten nach und nach (#88, nächster Schritt), Belege, Woche 2, Fortschritt löschen oder auf andere Geräte übertragen.

## Capabilities

### New Capabilities

- `karte`: Karte, Tageskarte, Fahrt und Fortschritt

### Modified Capabilities

- `arbeitstag`: Kundenzahl und Ziele je Tag, Rückweg zur Karte
- `pause`: „Spiel beenden“ am Arbeitstag
- `pizza-belegen`: „Story“ öffnet die Karte
- `ton`: Musik auf der Karte

## Impact

Startbildschirm, neue Karte, Tagesabschluss, Pause-Menü, Texte, Tests, `docs/spielidee.md`, `docs/stil.md`.

## Annahmen

- Die Orte heißen wie in der Variante: Deli, Waschsalon, Skatepark, Feuerwache, Plattenladen, Flohmarkt, Brücke.
- Tempo, Preise und Zutaten sind an allen Tagen gleich.
- Woche 2 ist auf der Karte als „kommt bald“ angekündigt.
