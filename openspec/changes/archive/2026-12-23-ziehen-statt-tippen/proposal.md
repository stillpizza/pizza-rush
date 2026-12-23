# Proposal

## Why

Ziehen und Tippen wechseln sich ab, das fühlt sich nicht harmonisch an. Künftig wird im Spiel alles gezogen. Dazu kommt ein neuer Handgriff: Tomatensauce verteilen (Issue #12).

## What Changes

- **Ausrollen:** Der Spieler rollt den Teig mit kreisenden Bewegungen aus.
- **Sauce:** Links steht eine offene Dose mit gefüllter Kelle. Der Spieler zieht sie über den ausgerollten Teig und kreist dreimal. Erst dann lässt sich der Boden auf die Spalten ziehen.
- **Ofen:** Ein blinkender Pfeil zeigt, dass eine Pizza fertig ist. Der Spieler schiebt sie nach rechts hinaus.
- **BREAKING:** Antippen und Doppeltippen entfallen.

**Nicht dabei:** Bestellungen (Issue #4), Geld (Issue #5), zu viel oder zu wenig Sauce, fertige Grafik, Sound.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `teig-ausrollen`: Kreisen statt Tippen, neu mit Tomatensauce
- `pizza-backen`: Hinausschieben statt Doppeltippen, neu mit Pfeil
- `pizza-belegen`: Nach dem Überladen braucht auch der neue Boden Sauce

## Impact

Spielregeln in `src/core/`, Spielszene und Texte. Der Ausrollbereich wird schmaler.

## Annahmen

- Zwei Kreise rollen den Teig aus: nach dem ersten ist er halb, nach dem zweiten vollständig fertig.
- Richtung und Pausen sind egal, der Fortschritt bleibt erhalten.
- Eine gefüllte Kelle reicht für alle drei Kreise, die Dose wird nie leer.
- Der Pfeil blinkt bei „fertig“ und „gut gebräunt“. Hinausschieben geht jederzeit, roh oder verkohlt ist die Pizza weiterhin gescheitert.
- Das Spiel startet weiter per Tippen.
