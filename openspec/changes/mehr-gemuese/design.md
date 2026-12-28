# Design

## Context

Beim Belegen stehen immer vier Schalen passend zur Bestellung. Neue Zutaten brauchen deshalb keinen Platz, aber eigene Bilder, einen Klang und einen Umriss, der auch klein eindeutig ist. Alle vier sind probeweise gezeichnet, siehe [uebersicht.jpg](uebersicht.jpg).

## Goals / Non-Goals

**Goals:** mehr Abwechslung, ohne dass ein Schritt anders geht als heute.
**Non-Goals:** neue Handgriffe, neue Preise, schwerere Bestellungen.

## Decisions

- **Mais, Oliven, Aubergine statt Kapern, Spinat, Zucchini.** Kapern sind zu klein zum Schneiden. Spinat ähnelt Basilikum, Zucchini in Scheiben der Aubergine. Die drei haben eigene Farben und Umrisse.
- **Mozzarella schmilzt dort, wo seine Scheiben liegen.** Der geriebene Käse läuft über die ganze Pizza. So sind beide auch gebacken sofort zu unterscheiden, und man sieht, wie viel darauf ist.
- **Mais und Oliven einzeln verstreut.** Die Häufchen der Probezeichnungen gefielen dem PO nicht. Jedes Stück sucht die größte Lücke zwischen den kleinen Stücken.
- **Nie beide Käse in einer Bestellung.** Dann bleibt Platz für Gemüse, und der falsche Käse in der Schale ist eine echte Verwechslungsgefahr.
- **Start mit 3 Portionen.** Gerechnet über 40.000 Spiele ohne Schneiden: Heute fehlt das erste Mal etwas bei Bestellung 4,2, mit zwölf Zutaten und 4 Portionen bei 5,5, mit 3 Portionen bei 3,9.
- **Vor dem Start nur malen, was der Tresen zeigt.** Alle Bilder vorher zu malen, würde jeden Start verlängern. Der Rest entsteht nebenher, bis der erste Teig fertig ist.

## Risks / Trade-offs

- Schwarze Oliven auf dunklem Grund sind schlecht zu sehen → heller mit violettem Schimmer.
- Weißer Mozzarella auf weißem Zettel → grauer Rand.
- Klänge dürfen zusammen 1 MB groß sein, nur 29 kB sind frei → den doppelten Glockenschlag beim Abspielen aus dem einfachen bilden, das spart 100 kB.
- Ein Bild wird zu früh gebraucht → sofort malen, Ruckler messen.
