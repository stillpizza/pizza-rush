# Designkonzept

Gilt für alles Neue, bis der PO es ändert. Er hat alle Regeln bestätigt, „Ton“, „Optik“ und „Bedienung“ in `/varianten` oder nach dem Spielen, den Rest am 1. Januar 2027.

## Leitidee

**Ein Food Truck mitten in New York: Draußen ist die Stadt in Bewegung, drinnen ist alles aufgeräumt und griffbereit.**

Daraus folgen drei Ebenen. Jede hat ihre Aufgabe, und keine übernimmt die einer anderen.

| Ebene | Was dort ist | Wie sie aussieht |
| --- | --- | --- |
| Hintergrund | Straße, Himmel, Häuser, Verkehr | bunt und lebendig, nie antippbar, nie wichtig |
| Arbeitsplatz | Pizza, Zutaten, Ofen, Kunden | plastisch und groß, die Pizza am größten |
| Bedienung | Knöpfe, Zettel, Tafeln, Leiste unten | Papier, Weiß und Fast-Schwarz, wenige feste Bausteine |

Im Zweifel gewinnt die untere Zeile: Stört der Hintergrund die Bedienung, wird er ruhiger.

## Ton

- **Klangwelt: echte Küche.** Messer, Teig, Ofenglocke, Kasse. Keine Spielautomaten-Töne, keine Melodien aus Handgriffen.
- **Kein Dauergeräusch.** Brutzeln klang nach Fritteuse und störte auf Dauer. Auch Holz- und Elektroofen gefielen nicht.
- **Extras klingen nur, solange etwas herauskommt:** Öl fließt leise, Streuer rasseln, Blätter rascheln. Eine Flasche klirrt, wenn sie wieder steht.
- **Gleich laut:** Handgriffe ähnlich laut, die Ofenglocke am lautesten, das Wischen kaum hörbar.
- **Hintergrundmusik:** fröhlich, modern-italienisch, 125 Schläge pro Minute, von einer Musik-KI. Deutlich leiser als die Geräusche, auf dem Startbildschirm, auf der Karte und während des Spiels, nicht beim Ergebnis. Selbst berechnete Tarantella, Funk und Jazz gefielen nicht.

## Optik

- **Stil: plastisch.** Weiches Licht von links oben, runde Formen, Glanz, Verläufe und weiche Schatten. Keine Umrisslinien, keine flachen Farbflächen. „Comic“ und „Retro-Plakat“ standen zur Wahl.
- **Ort: Food Truck in New York.** Urban mit etwas Punk. Am Tresen die Straße, drinnen Edelstahl und dunkles Blech, dazu gelb-schwarzes Taxi-Karo. Die warme Backstube von vorher ist abgelöst.
- **Arbeitsfläche:** helle Dielen mit Mehl, das sich mit jedem Handgriff verteilt. Dunkles Nussholz und ein Schneidblock standen zur Wahl.
- **Karte:** eine Straße von oben, an der die Tage liegen, mit Häusern, Bäumen und Fluss am Rand. Die ganze Woche ist ohne Wischen zu sehen. Gelb pulsiert, was dran ist, Schwarz ist geschafft, Grau noch zu. Linienplan und Straßenzug standen zur Wahl.
- **Farben:** siehe „Farben und ihre Bedeutung“.
- **Schrift:** Fredoka in sieben festen Größen, siehe „Schrift“.
- **Die Pizza ist das Herzstück.** Sie soll in jedem Schritt Appetit machen, am meisten, wenn sie fertig ist: große, ordentlich verteilte Stücke unter zerlaufenem Käse. „Gestreut“ mit vielen kleinen Stücken stand zur Wahl. Nur was klein ist, also Mais und Oliven, liegt einzeln über die ganze Pizza verstreut, nie in Häufchen.
- **Teig** sieht aus wie von Hand gedehnt: Jede Stufe hat ihre eigene Form, der fertige Boden ist fast rund, und der Rand rollt an der Seite weich nach unten. Perfekt rund nach schiefen Zwischenstufen und ein fließender Übergang standen zur Wahl.
- **Nicht fotorealistisch:** Neue Bilder von Essen bekommen dieselben Farben und dasselbe Licht wie die gemalte Pizza (`src/pizza/`). Fotos sind Vorlage für die Form, nicht für die Oberfläche.
- **Käse** ist nur zu sehen, wenn welcher aufgelegt wurde. Eine, zwei und drei Portionen sehen deutlich verschieden aus, und auch unter der dichtesten Decke schauen Zutaten heraus. Geriebener ist gelb und läuft über alles, Mozzarella ist weiß und bleibt in Fladen liegen.
- **Zutaten** sind im Flug ganz, in den Schalen und auf der Pizza geschnitten. Als Symbol auf Zetteln sehen sie aus wie das, wonach man gerade greift: beim Schneiden ganz, sonst geschnitten. Umriss und Farbe unterscheiden sie sofort, auch die Extras: Basilikum breit und glatt, Rucola lang und gezackt, Oregano winzig und dunkel.
- **Öle und Gewürze** sieht man genau dort, wo der Spieler sie verteilt hat. Öl liegt als glänzender Faden auf allem darunter, Chiliöl rot, Knoblauchöl golden mit hellen Stückchen. Gewürze sind feine Krümel. Was später kommt, liegt oben.
- **Behälter** zeigen, was man damit macht: Blätter und Hobel liegen in Schalen, Öle stehen in Flaschen, Gewürze in Streuern. Schalen werden für mehr Auswahl nicht kleiner.
- **Backstufen** zeigt ein Tacho mit Zeiger und grünem Wunschbereich. Der letzte Abschnitt ist rot-schwarz gestreift und wird ganz rot, wenn die Pizza verbrannt ist. Eine Flamme am Ende eines kürzeren Rings stand zur Wahl. Nie eine Skala aus Brauntönen.
- **Bilder** sind SVG-Dateien in `src/images/`. Die Zeichenfläche jeder Datei ist ihre Größe im Spiel. Pizza, geschnittene Zutaten und Extras malt das Spiel selbst (`src/pizza/`), weil es zu viele Beläge für fertige Bilder gibt.

## Farben und ihre Bedeutung

Eine Farbe heißt überall dasselbe. Alle Farben der Bedienung stehen in `src/scenes/look.ts`.

| Farbe | Bedeutung | Beispiele |
| --- | --- | --- |
| Taxi-Gelb | der nächste Handgriff im Spiel, oder: ist gewählt, ist an | „Annehmen“, „Zur Pizza“, gewählte Station, „Musik: an“ |
| Grün | Geld, gut, oder: weiter geht es | „2 $ kassieren“, „Weiter“, „Losfahren“, „passt“ |
| Rot | in den Ofen, Fehler, oder: lässt sich nicht zurücknehmen | „In den Ofen“, „passt nicht“, „Ja, neu starten“ |
| Rot, pulsierend | sofort handeln | Ofen-Alarm |
| Hell | geht auch, ist aber nicht der Hauptweg | „Mehr Zutaten“, „Zurück“, „Neues Spiel“ |
| Fast-Schwarz | Grund, Leisten, ausgeschaltet | Leiste unten, „Musik: aus“ |
| Grau | gerade nichts zu tun, Nebensache | „Alles voll“, „Noch nichts fertig“ |
| Türkis | nur der Food Truck, nie Bedienung | Startbildschirm, Karte, Symbol „Tresen“ |
| Pink | nur Leuchtschrift und Hintergrund, nie Bedienung, einzige Ausnahme ist das Neonschild mit dem Highscore | „Pizza Rush“, Ladenschild, Haare der Pizzabäckerin, Irokese eines Kunden |

Der Food Truck ist türkis, damit er sich vom schwarzen Schild, von Taxis und Gehweg abhebt. Rot und Creme standen zur Wahl. Auf dem Startbildschirm steht er im Mittelpunkt, Pizzabäckerin und Kunden schauen nach vorn. Eine große Pizza im Vordergrund, der Truck als Menü und Figuren von der Seite standen zur Wahl.

Im Truck steht eine Latina mit pinkem Bob, rasierter Seite, Ohrringen und Nasenring, auch im kleinen Truck auf der Karte. Die Figuren sollen möglichst divers sein und keine Klischees bedienen, deshalb kein italienischer Pizzabäcker mit Schnurrbart.

## Schrift

| Stufe | Im Code | Größe | Stärke | Wofür |
| --- | --- | --- | --- | --- |
| Klein | `small` | 14 | normal | Namen unter Bildern, Angaben auf Zetteln, Zähler |
| Normal | `normal` | 16 | normal | Erklärungen, Stationen, graue Nebensätze |
| Betont | `strong` | 18 | normal | Knöpfe, Beträge, Zeilen auf dem Kassenbon |
| Überschrift | `heading` | 22 | fett | Teile einer Tafel, Zahlen auf der Karte, Ergebnis |
| Titel | `title` | 30 | fett | Titel jeder Tafel, Ort des Tages, kurze Hinweise im Spiel |
| Meldung | `shout` | 42 | fett | „Alles voll“ |
| Name | `name` | 58 | fett | „Pizza Rush“ auf dem Startbildschirm und die eine Zahl, auf die es bei einem Ergebnis ankommt |

1. Kleiner als 14 wird Text nie. Normale Stärke bis 18, fett ab 22.
2. Passt ein Text nicht, wird er gekürzt oder bekommt mehr Platz. Er wird nicht kleiner.
3. Größen kommen nur aus dieser Liste (`addText` in `src/scenes/look.ts`). Eine freie Zahl fällt schon bei der Typprüfung auf.
4. Einzige Ausnahme sind die Ziffern in runden Nummern, sie füllen den Kreis.

## Bausteine

Neues wird aus diesen Teilen gebaut. Fehlt eines, kommt es erst hierher und dann ins Spiel.

- **Knopf** (`Button`): 48 hoch, runde Ecken, weißer Rand, Schrift „Betont“, ein bis drei Wörter. Schalter sehen genauso aus und sind genauso groß.
- **Tafel** (`Panel`): helles Papier mit gelbem Rand, 340 breit. Ihre Höhe folgt aus dem Inhalt: Titel 44 unter dem oberen Rand, mit kleiner Zeile darüber 34, und 20 frei unter dem letzten Knopf. Der wichtigste Knopf ist grün und steht ganz unten, bei zwei nebeneinander rechts. Wird etwas gelöscht, ist er rot, und ganz unten steht „Abbrechen“.
- **Kassenbon** (`Receipt`): zeigt jedes Ergebnis, am Ende eines Arbeitstags und eines endlosen Spiels. Weißes Papier ohne gelben Rand, 304 breit, unten gezackt, gestrichelte Linien zwischen den Teilen, darunter zwei Knöpfe. Er läuft von oben herein. Eine Tafel wie sonst und eine Rangliste standen zur Wahl.
- **Stempel:** sagt auf dem Kassenbon, wie es ausgegangen ist, grün oder rot, leicht schräg. Er landet als Letztes, nach den Sternen.
- **Neonschild** (`HighscoreSign`): hängt unter „Pizza Rush“, zeigt den Highscore und öffnet die fünf besten Spiele. Der pinke Rand pulsiert, die Schrift bleibt ruhig. Ein Knopf oben links, ein Bon am Truck und ein Wechsel aus Pink und Gelb standen zur Wahl.
- **Abdunkeln:** Steht das Spiel still, ist es hinter der Tafel dunkel. Läuft es weiter wie beim Bestellzettel, bleibt es gut zu sehen.
- **Farbiges Feld** (`addField`): hebt in einer Tafel genau eine Sache hervor, etwa „Neu“ oder den Gewinn.
- **Runde Nummer** (`addNumber`): gehört zu einer Bestellung und sieht überall gleich aus.
- **Ladebild:** eine Pizza von oben, die sich auf Fast-Schwarz dreht, darunter ein Streifen Taxi-Karo. Steht in `index.html` und braucht weder Programm noch Schrift, damit es sofort da ist.
- **Zahl auf Schwarz:** sagt, wie viele warten, übrig oder verpasst sind. Sie wird rot, wenn es dringend ist, zum Beispiel bei voller Schlange.
- **Abzeichen besonderer Gäste** (`guest-hurried`, `guest-critic`): Stoppuhr und Notizblock stehen neben dem Kopf, auf dem Zettel und in den Einzelheiten, überall dasselbe Bild. Nur wer anders zahlt, trägt eines.
- **Meldung für verpasste Kunden** (`MissedSign`): steht auf jeder Station an derselben Stelle unter den Zetteln, 2,5 Sekunden lang rot. Nur am Tresen bleibt sie danach schwarz stehen.
- **Leiste unten:** vier Stationen, immer an derselben Stelle. Ihre Symbole haben dieselben Farben wie die Dinge im Spiel, der Food Truck ist also türkis mit gelb-schwarzer Markise.
- **Zahnrad:** rund, 46 breit, öffnet oben rechts auf dem Startbildschirm die Einstellungen. Der einzige Knopf ohne Wort, weil man ihn selten braucht und das Zeichen kennt.

## Abstände

1. Inhalt einer Tafel ist 302 breit, links und rechts bleiben 19 frei.
2. Zwischen zwei Knöpfen nebeneinander sind 10 frei, untereinander mindestens 10.
3. Ein Bild und seine Zahl berühren sich nicht.
4. Was man antippt, ist mindestens 44 hoch und breit.

## Bewegung

1. **Der Hintergrund lebt, aber leise.** Wolken ziehen, Taxis, ein Bus und Autos fahren, Passanten gehen, manchmal mit Hund, und ein Gulli dampft. Alles ohne Ton.
2. **Ruhig:** nie mehr als zwei Fahrzeuge je Spur, dazwischen ist die Straße auch einmal leer. Nichts blinkt, nichts hält an. Einzige Ausnahme ist das Neonschild mit dem Highscore: Es wirbt wie eine Leuchtreklame, aber höchstens einmal je Sekunde.
3. **Immer dahinter:** Der Verkehr fährt hinter Kunden, Tresen und Knöpfen. Niemand davon sieht aus wie ein Kunde, der bestellen will: klein, auf der anderen Straßenseite, ohne Gesicht zum Spieler. Fahrzeuge fahren in der Mitte ihrer Spur, nie auf Linie oder Bordstein. Kleidung hebt sich von dunklen Türen und Schaufenstern ab.
4. **Nur dort, wo die Straße ist:** am Tresen und auf dem Startbildschirm. Beide zeigen dieselbe Straße aus denselben Bildern, nur anders eingerahmt. Auf dem Startbildschirm fehlen die Ladenschilder: Dicht unter „Pizza Rush“ sähen sie aus, als gehörten sie dazu. Beim Zubereiten, Schneiden, Backen und Anrichten bleibt der Grund still.
5. **Bewegung in der Bedienung hat einen Grund:** Etwas ist angekommen, fertig oder dringend. Sie dauert höchstens eine halbe Sekunde. Nur beim Ergebnis landen Sterne und Stempel nacheinander, zusammen in höchstens anderthalb. Nur ein Alarm pulsiert weiter.
6. Was stehen bleibt, verrutscht nicht: Wechselt nur ein Teil einer Ansicht, behält alles andere seinen Platz.
7. Wer am Gerät „Bewegung reduzieren“ eingestellt hat, sieht ein stehendes Straßenbild, ein ruhig leuchtendes Neonschild und sofort den ganzen Kassenbon.

## Aufräumen

1. Neben einer Aktion steht keine Deko, weder neben Knöpfen noch neben Dingen zum Ziehen oder Antippen.
2. Ein Symbol im Arbeitsbereich hat immer eine Bedeutung. Ohne Bedeutung kommt es weg.
3. New York und Punk leben im Hintergrund: Straße, Kunden, Truck, Markise, Startbild.
4. Dieselbe Information steht nur einmal auf dem Bildschirm, und nur dort, wo man sie für den aktuellen Schritt braucht.

## Bedienung

- **Ein Handgriff je Schritt.** Alles, was in einem Schritt zur Wahl steht, funktioniert gleich, auch wenn es verschieden aussieht.
- Alles Wichtige liegt in Reichweite des Daumens. Zwischen den Stationen wechselt ein einziger Tipp unten.
- Verschiedene Aufgaben sehen verschieden aus und haben getrennte Felder. Der Spieler entscheidet, was er zuerst macht.

## Prüfliste für jede neue Ansicht

1. Ist in zwei Sekunden klar, was der nächste Handgriff ist? Es gibt höchstens einen gelben, grünen oder roten Hauptknopf je Aufgabe.
2. Heißt jede Farbe das, was in der Tabelle steht?
3. Besteht alles aus den Bausteinen oben?
4. Steht etwas doppelt oder ohne Bedeutung da? Dann weg damit.
5. Erreicht der Daumen alles Wichtige?
6. Passt es neben die anderen Ansichten? `/vergleich` zeigt alle auf einen Blick.

Einen Teil prüft `npm run check` von selbst (`tests/unit/design.test.ts`): keine Farbe außerhalb der Liste, keine freie Schriftgröße, keine selbst gebaute Tafel, alle Knöpfe in derselben Form.
