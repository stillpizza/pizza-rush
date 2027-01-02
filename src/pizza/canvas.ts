import { VARIANT } from '../variante';
import { FIELD } from './relief';

export type Picture = HTMLCanvasElement;

export function createCanvas(width: number, height = width): [Picture, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const pen = canvas.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';
  return [canvas, pen];
}

/**
 * Gibt den Speicher sofort frei. Safari begrenzt ihn für alle Zeichenflächen zusammen und räumt sonst
 * erst spät auf.
 */
export function release(...canvases: readonly HTMLCanvasElement[]): void {
  for (const canvas of canvases) canvas.width = canvas.height = 0;
}

export function toCanvas(pixels: Uint8ClampedArray<ArrayBuffer>, size: number): Picture {
  const [canvas, pen] = createCanvas(size);
  pen.putImageData(new ImageData(pixels, size), 0, 0);
  return canvas;
}

/** Verkleinert höchstens auf die Hälfte je Schritt, sonst flimmern feine Kanten. */
function resize(picture: Picture, width: number, height: number): Picture {
  const [canvas, pen] = createCanvas(
    Math.max(width, picture.width / 2),
    Math.max(height, picture.height / 2),
  );
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  if (canvas.width <= Math.ceil(width) && canvas.height <= Math.ceil(height)) return canvas;
  const smaller = resize(canvas, width, height);
  release(canvas);
  return smaller;
}

/** Aus welcher Richtung und wie groß eine Pizza zu sehen ist, in Punkten. */
export interface Angle {
  /** Breite des gemalten Quadrats, die Pizza füllt es fast aus. */
  readonly width: number;
  /** 1 ist genau von oben. */
  readonly squash: number;
  /** Höhe des Teigs, von der Seite gesehen. */
  readonly edge: number;
}

/** Platz für den Schatten um die Pizza. */
export const SHADOW = 12;

/** Wie dunkel der abgerundete Rand ist: an welcher Stelle von links, oben und unten. */
const ROLL = [
  [0, 0.08, 0.46],
  [0.3, 0.29, 0.62],
  [0.5, 0.37, 0.66],
  [0.7, 0.5, 0.7],
  [1, 0.5, 0.72],
] as const;

/**
 * Setzt das Bild von oben in diese Ansicht. Rundherum bleibt Platz für den Schatten.
 *
 * @param side Farbe des Teigs von der Seite
 */
export function view(
  picture: Picture,
  { width, squash, edge }: Angle,
  side: string,
  pixels: number,
  rounded = Boolean(VARIANT),
): Picture {
  const top = resize(picture, width * pixels, width * squash * pixels);
  // Alles auf ganze Bildpunkte: Sonst rechnet der Browser jede Lage neu um, das kostet das Zehnfache.
  const at = Math.round(SHADOW * pixels);
  const [canvas, pen] = createCanvas(top.width + 2 * at, top.height + 2 * at + edge * pixels);
  if (edge > 0 && rounded) {
    // Der Rand rollt nach unten weg: von Lage zu Lage dunkler, darunter der Schatten auf dem Tisch.
    const [rim, ink] = createCanvas(top.width, top.height);
    ink.drawImage(top, 0, 0);
    ink.globalCompositeOperation = 'source-in';
    ink.fillStyle = side;
    ink.fillRect(0, 0, rim.width, rim.height);
    ink.globalCompositeOperation = 'source-atop';
    // Warmes Braun, aber nie heller als der Teig selbst, sonst leuchtet der Rand einer verbrannten Pizza.
    const [red = 0, green = 0, blue = 0] = (side.match(/\d+/g) ?? []).map(Number);
    const brown = [Math.min(84, red / 2), Math.min(40, green / 2), Math.min(10, blue / 2)].join();
    const layers = Math.max(1, Math.round(edge * pixels * 0.5));
    for (let layer = layers; layer > 0; layer--) {
      const deep = layer / layers;
      const shade = ink.createLinearGradient(0, 0, rim.width, 0);
      for (const [x, above, below] of ROLL) {
        // Oben so dunkel, wie der gemalte Rand dort endet, sonst sieht man eine Linie.
        const dark = above + (below - above) * deep ** 1.2;
        shade.addColorStop(x, `rgba(${brown},${dark.toFixed(3)})`);
      }
      ink.fillStyle = side;
      ink.fillRect(0, 0, rim.width, rim.height);
      ink.fillStyle = shade;
      ink.fillRect(0, 0, rim.width, rim.height);
      castShadow(pen, layer === layers ? pixels : 0, 5);
      if (layer === layers) pen.shadowOffsetX = 2 * pixels;
      pen.drawImage(rim, at, at + Math.round(deep * edge * pixels));
      pen.shadowOffsetX = 0;
    }
    castShadow(pen, 0, 0);
    release(rim);
  } else if (edge > 0) {
    // Der Teig von der Seite: dieselbe Form in einer Farbe, rechts im Schatten.
    const [rim, ink] = createCanvas(top.width, top.height);
    ink.drawImage(top, 0, 0);
    ink.globalCompositeOperation = 'source-in';
    ink.fillStyle = side;
    ink.fillRect(0, 0, rim.width, rim.height);
    const shade = ink.createLinearGradient(0, 0, rim.width, 0);
    shade.addColorStop(0.1, 'rgba(70,30,5,.12)');
    shade.addColorStop(0.5, 'rgba(70,30,5,.2)');
    shade.addColorStop(1, 'rgba(70,30,5,.48)');
    ink.globalCompositeOperation = 'source-atop';
    ink.fillStyle = shade;
    ink.fillRect(0, 0, rim.width, rim.height);
    const layers = Math.max(1, Math.round(edge * pixels * 0.5));
    for (let layer = layers; layer > 0; layer--) {
      // Nur die unterste Schicht wirft Schatten.
      castShadow(pen, layer === layers ? pixels : 0, 3);
      pen.drawImage(rim, at, at + Math.round((layer / layers) * edge * pixels));
    }
    castShadow(pen, 0, 0);
    release(rim);
  } else castShadow(pen, pixels, 4);
  pen.drawImage(top, at, at);
  release(top);
  return canvas;
}

export function castShadow(pen: CanvasRenderingContext2D, pixels: number, below: number): void {
  pen.shadowColor = pixels > 0 ? 'rgba(0,0,0,.47)' : 'transparent';
  pen.shadowBlur = 9 * pixels;
  pen.shadowOffsetY = below * pixels;
}

/** Punkte je Maß der Verteilung in dieser Ansicht. */
export const scaleOf = ({ width }: Angle): number => width / FIELD;
