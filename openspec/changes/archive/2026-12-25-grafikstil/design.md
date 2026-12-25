# Design

## Context

Bisher zeichnet jede Szene ihre Teile aus Emojis, Rechtecken und Ellipsen. Der Canvas hat fest 390 × 844 Bildpunkte, und das iPhone zieht ihn auf das Dreifache auf.

## Goals / Non-Goals

**Goals:** Aussehen der Variante C aus Pull Request 35, unveränderte Maße und Trefferflächen.

**Non-Goals:** austauschbare Stile, neue Animationen.

## Decisions

- **Stil C, „Plastisch“**, statt A „Comic“ und B „Retro-Plakat“: Er gefiel dem Product Owner am besten und passt zu den Geräuschen der echten Küche. Was ihn an einzelnen Objekten und ihrer Anordnung stört, hängt nicht am Stil und folgt später.
- **SVG-Dateien statt Bildern aus dem Bildgenerator:** Sie liegen in genau dem gewählten Aussehen vor, sind klein und in jeder Größe scharf. Jede Datei lässt sich später einzeln durch ein generiertes Bild ersetzen.
- **Canvas in echter Auflösung, Kamera vergrößert:** Die Szenen rechnen weiter in 390 × 844 Punkten. Alle Maße umzurechnen wäre fehleranfällig. Begrenzt auf das Dreifache und auf die Größe, in der das Spiel zu sehen ist.
- **Hintergrund, Kopfzeile und Küchenzeile sind je ein Bild:** Viele Einzelteile kosteten schon früher Bildrate.
- **Eine Textur je Zeichenbefehl, keine Kantenglättung der Grafikkarte:** Ohne Grafikkarte, also in den Browser-Tests, stieg die Bildrate damit und mit einem kleineren Hintergrundbild von 22 auf 55 bis 60 Bilder pro Sekunde. Runde Formen müssen deshalb Bilder sein, von Phaser gezeichnete Kreise hätten Treppen.
- **Handys zählen immer als hochkant:** Die Auflösung steht beim Laden fest. Sonst bliebe ein quer geöffnetes Spiel nach dem Drehen unscharf.
- **Schrift im Spiel mitgeliefert** statt von einem Schriftdienst geladen: kein fremder Server, passt für die spätere App.

## Risks / Trade-offs

- Mehr Bildpunkte können ältere iPhones bremsen → Obergrenze der Auflösung ist eine einzige Zahl, Testauftrag an den Product Owner.
- Browser-Tests rechnen ohne Grafikkarte → die Testgeräte zeichnen in halber Auflösung, die volle prüft ein eigener Test.
