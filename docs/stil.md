# Stil

Vom PO in `/varianten` entschieden. Gilt für alles Neue, bis er es ändert.

## Ton

- **Klangwelt: echte Küche.** Messer, Teig, Ofenglocke, Kasse. Keine Spielautomaten-Töne, keine Melodien aus Handgriffen.
- **Kein Dauergeräusch.** Brutzeln klang nach Fritteuse und störte auf Dauer. Auch Holz- und Elektroofen gefielen nicht.
- **Gleich laut:** Handgriffe ähnlich laut, die Ofenglocke am lautesten, das Wischen kaum hörbar.
- **Hintergrundmusik:** fröhlich, modern-italienisch, 125 Schläge pro Minute, von einer Musik-KI. Deutlich leiser als die Geräusche, auf dem Startbildschirm und während des Spiels, nicht auf dem Endbild. Selbst berechnete Tarantella, Funk und Jazz gefielen nicht.

## Optik

- **Stil: plastisch.** Weiches Licht von links oben, runde Formen, Glanz, Verläufe und weiche Schatten. Keine Umrisslinien, keine flachen Farbflächen. „Comic“ und „Retro-Plakat“ standen zur Wahl.
- **Ort: Food Truck in New York.** Urban mit etwas Punk. Am Tresen die Straße, drinnen Edelstahl und dunkles Blech, dazu gelb-schwarzes Taxi-Karo. Die warme Backstube von vorher ist abgelöst.
- **Farben:** Fast-Schwarz `#141519` als Grund, helles Papier für Zettel und Felder. Taxi-Gelb für alles, was gewählt ist oder man antippt. Grün heißt Geld oder „jetzt richtig“, Rot heißt „In den Ofen“ oder Fehler, pulsierendes Rot „sofort handeln“, Pink bleibt Akzent im Hintergrund.
- **Schrift:** Fredoka, für Titel und große Meldungen in der fetteren Stärke.
- **Die Pizza ist das Herzstück.** Sie soll in jedem Schritt Appetit machen, am meisten, wenn sie fertig ist: große, ordentlich verteilte Stücke unter zerlaufenem Käse. „Gestreut“ mit vielen kleinen Stücken stand zur Wahl. Nur was klein ist, also Mais und Oliven, liegt einzeln über die ganze Pizza verstreut, nie in Häufchen.
- **Käse** ist nur zu sehen, wenn welcher aufgelegt wurde. Eine, zwei und drei Portionen sehen deutlich verschieden aus, und auch unter der dichtesten Decke schauen Zutaten heraus. Geriebener ist gelb und läuft über alles, Mozzarella ist weiß und bleibt in Fladen liegen.
- **Zutaten** sind im Flug ganz, in den Schalen und auf der Pizza geschnitten. Als Symbol auf Zetteln sehen sie aus wie das, wonach man gerade greift: beim Schneiden ganz, sonst geschnitten. Umriss und Farbe unterscheiden sie sofort, auch die Extras: Basilikum breit und glatt, Rucola lang und gezackt.
- **Backstufen** zeigt ein Tacho mit Zeiger und grünem Wunschbereich, nie eine Skala aus Brauntönen.
- **Bilder** sind SVG-Dateien in `src/images/`. Die Zeichenfläche jeder Datei ist ihre Größe im Spiel. Pizza, geschnittene Zutaten und Extras malt das Spiel selbst (`src/pizza/`), weil es zu viele Beläge für fertige Bilder gibt.

## Aufräumen

1. Neben einer Aktion steht keine Deko, weder neben Knöpfen noch neben Dingen zum Ziehen oder Antippen.
2. Ein Symbol im Arbeitsbereich hat immer eine Bedeutung. Ohne Bedeutung kommt es weg.
3. New York und Punk leben im Hintergrund: Straße, Kunden, Truck, Markise, Startbild.
4. Dieselbe Information steht nur einmal auf dem Bildschirm, und nur dort, wo man sie für den aktuellen Schritt braucht.

## Bedienung

- Alles Wichtige liegt in Reichweite des Daumens. Zwischen den Stationen wechselt ein einziger Tipp unten.
- Verschiedene Aufgaben sehen verschieden aus und haben getrennte Felder. Der Spieler entscheidet, was er zuerst macht.
