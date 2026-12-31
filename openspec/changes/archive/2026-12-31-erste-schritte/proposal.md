# Proposal

## Why

Kein Hinweis erklärt den Anfang: Bestellung annehmen, Teig, Sauce, Belag, Ofen, Schneiden, Einpacken, Kassieren. Wer das Spiel nicht kennt, muss das selbst herausfinden (Issue #123).

## What Changes

Eine Hand macht im laufenden Spiel den nächsten Handgriff vor, bis die erste Pizza verkauft ist. Das Spiel hält dafür nicht an, und es gibt keinen Text und kein „OK“. Wer selbst weiterspielt, sieht sie kaum: Sie kommt erst, wenn der Spieler kurz nichts tut.

**Nicht dabei:** die zehn Hinweise bleiben, wie sie sind. Das Schneiden der Zutaten erklärt weiter sein Hinweis.

## Capabilities

### New Capabilities

- `erste-schritte`: die Hand, die die erste Pizza vormacht

### Modified Capabilities

Keine.

## Impact

Spielszene, gespeicherter Fortschritt, ein neues Bild, Tests.

## Annahmen

Der PO hat am 31.12.2026 Form und Häufigkeit entschieden (Animation im Spiel, ohne Unterbrechung, einmal) und den Rest den Empfehlungen überlassen:

- Sie gilt im endlosen Spiel genauso wie am Tag 1.1, denn man kann mit beiden anfangen.
- Sie zählt als Tutorial: Die Schalter und „Tutorials zurücksetzen“ gelten auch für sie.
- Wer schon einen Stern hat, sieht sie nicht mehr, außer er setzt die Tutorials zurück.
