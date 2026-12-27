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
  const done = canvas.width <= Math.ceil(width) && canvas.height <= Math.ceil(height);
  return done ? canvas : resize(canvas, width, height);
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
): Picture {
  const [w, h] = [width * pixels, width * squash * pixels];
  const top = resize(picture, w, h);
  const [canvas, pen] = createCanvas(w + 2 * SHADOW * pixels, h + (edge + 2 * SHADOW) * pixels);
  const at = SHADOW * pixels;
  if (edge > 0) {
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
      pen.drawImage(rim, at, at + (layer / layers) * edge * pixels, w, h);
    }
    castShadow(pen, 0, 0);
  } else castShadow(pen, pixels, 4);
  pen.drawImage(top, at, at, w, h);
  return canvas;
}

export function castShadow(pen: CanvasRenderingContext2D, pixels: number, below: number): void {
  pen.shadowColor = pixels > 0 ? 'rgba(0,0,0,.47)' : 'transparent';
  pen.shadowBlur = 9 * pixels;
  pen.shadowOffsetY = below * pixels;
}

/** Punkte je Maß der Verteilung in dieser Ansicht. */
export const scaleOf = ({ width }: Angle): number => width / FIELD;
