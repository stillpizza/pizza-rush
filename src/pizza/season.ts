import type { Seasoning } from '../core/ingredients';
import type { Crumb, Oil, Strewn } from '../core/strew';
import type { Steps } from './relief';

type Pen = CanvasRenderingContext2D;
/** Farbe und Höhe entstehen getrennt, siehe shapes.ts. */
interface Pens {
  readonly color: Pen;
  readonly height: Pen;
}
/** Ein Faden von innen nach außen: so viel schmaler als der ganze Faden, in dieser Farbe. */
type Rings = readonly (readonly [less: number, color: string])[];

const OIL: Partial<Record<Strewn['kind'], Rings>> = {
  'chili-oil': [
    [1, '#f0520f'],
    [0, '#a81c02'],
  ],
  'garlic-oil': [
    [1, '#fbc92c'],
    [0, '#a06c04'],
  ],
};
/** So viel verdeckt das Öl von dem, was darunterliegt. */
export const OPACITY = 0.74;
/**
 * Das Höhenbild ist sonst grau. Öl hebt nur Rot an, daran erkennt das Malen, wo es nass ist und glänzt.
 * In der Mitte ist der Faden am höchsten.
 */
const OIL_HEIGHT: Rings = [
  [1.9, 'rgb(72,0,0)'],
  [1, 'rgb(54,0,0)'],
  [0, 'rgb(26,0,0)'],
];
/** Ab diesem Unterschied zwischen Rot und Blau im Höhenbild ist es ganz nass. */
const WET = 45;
export const wetness = (height: Uint8ClampedArray, pixel: number): number =>
  Math.min(1, Math.max(0, height[pixel]! - height[pixel + 2]!) / WET);

interface Look {
  readonly colors: readonly string[];
  /** Länge und Breite im Verhältnis zur Größe. */
  readonly long: number;
  readonly wide: number;
  readonly height: string;
}
const CRUMBS: Record<Seasoning, Look> = {
  'chili-oil': {
    colors: ['#8e1006', '#b51c0a', '#ffd98a'],
    long: 1.35,
    wide: 0.77,
    height: 'rgb(112,112,112)',
  },
  'garlic-oil': {
    colors: ['#fff6dc', '#ffeec2', '#f3d594'],
    long: 1.15,
    wide: 0.95,
    height: 'rgb(112,112,112)',
  },
  chili: {
    colors: [
      '#e8341a',
      '#ff6a36',
      '#a5160a',
      '#ff4a20',
      '#ffd982',
      '#ff5a2c',
      '#7a0d06',
      '#ffc861',
    ],
    long: 1.35,
    wide: 0.77,
    height: 'rgb(64,64,64)',
  },
  oregano: {
    colors: ['#5f8430', '#7da243', '#37521c', '#4c6d27', '#93b257', '#6b7f3a'],
    long: 1.7,
    wide: 0.77,
    height: 'rgb(64,64,64)',
  },
};

export function crumbColor(kind: Seasoning, { tone }: Crumb): string {
  const { colors } = CRUMBS[kind];
  return colors[Math.floor(tone * colors.length)]!;
}

/** Ein flacher, eckiger Krümel. */
export function drawCrumb(pen: Pen, kind: Seasoning, crumb: Crumb, color: string): void {
  const { x, y, size, turn, tone } = crumb;
  const { long, wide } = CRUMBS[kind];
  // Kein Krümel ist wie der andere.
  const broad = size * (wide + (((tone * 7) % 1) - 0.5) * 0.3);
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  pen.fillStyle = color;
  pen.beginPath();
  pen.moveTo(-size * long, size * 0.1);
  pen.lineTo(-size * 0.2, -broad);
  pen.lineTo(size * long, -size * 0.15);
  pen.lineTo(size * 0.25, broad);
  pen.closePath();
  pen.fill();
  pen.restore();
}

/** Ein Stück Faden in einer Farbe, ohne Anfang ein Tropfen. */
function drawThread(pen: Pen, { x, y, size, from }: Oil, less: number, color: string): void {
  pen.beginPath();
  if (from) {
    pen.strokeStyle = color;
    pen.lineCap = 'round';
    pen.lineWidth = Math.max(0.6, size + from.size - less * 2);
    pen.moveTo(from.x, from.y);
    pen.lineTo(x, y);
    pen.stroke();
  } else {
    pen.fillStyle = color;
    pen.arc(x, y, Math.max(0.5, size - less), 0, Math.PI * 2);
    pen.fill();
  }
}

function drawRings(pen: Pen, oil: Oil, rings: Rings): void {
  // Was außen ist, kommt unter alles andere. Sonst hätte jedes Stück Faden einen eigenen Rand.
  for (const [i, [less, color]] of rings.entries()) {
    pen.globalCompositeOperation = i ? 'destination-over' : 'source-over';
    drawThread(pen, oil, less, color);
  }
  pen.globalCompositeOperation = 'source-over';
}

export const drawOil = (pen: Pen, kind: Strewn['kind'], oil: Oil): void =>
  drawRings(pen, oil, OIL[kind] ?? []);

/** Licht auf dem Faden, solange er noch nicht mit der ganzen Pizza beleuchtet ist. */
export function drawGlint(pen: Pen, { x, y, size, from }: Oil): void {
  const off = size * 0.35;
  const glint: Oil = { x: x - off, y: y - off, size: size * 0.16 + 0.3 };
  // Ein Stück weiter vorne beginnen, denn der neue Faden deckt das Ende des vorigen Lichts zu.
  const back = from && { x: 2 * from.x - x - off, y: 2 * from.y - y - off, size: 0.45 };
  drawThread(pen, back ? { ...glint, from: back } : glint, 0, 'rgba(255,255,255,.75)');
}

/** So viele Krümel oder Fadenstücke werden am Stück gezeichnet. */
const AT_ONCE = 50;

/**
 * Zeichnet Öl und Krümel eines Zugs über alles, was schon da ist.
 *
 * @param own leere Zeichenflächen in derselben Größe. Der Zug entsteht erst dort, damit das Öl überall
 *   gleich durchscheint, auch wo es sich kreuzt.
 */
export function* drawSeason(pens: Pens, own: Pens, stroke: Strewn): Steps<void> {
  const kind = stroke.kind as Seasoning;
  const merge = (pen: Pen, from: Pen, how: GlobalCompositeOperation, alpha: number) => {
    pen.save();
    pen.resetTransform();
    pen.globalCompositeOperation = how;
    pen.globalAlpha = alpha;
    pen.drawImage(from.canvas, 0, 0);
    pen.restore();
  };
  for (const pen of [own.color, own.height]) {
    pen.save();
    pen.resetTransform();
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.restore();
  }
  if (stroke.oil.length > 0) {
    for (const [i, oil] of stroke.oil.entries()) {
      drawOil(own.color, kind, oil);
      drawRings(own.height, oil, OIL_HEIGHT);
      if (i % AT_ONCE === 0) yield;
    }
    merge(pens.color, own.color, 'source-over', OPACITY);
    yield;
  }
  for (const [i, crumb] of stroke.crumbs.entries()) {
    drawCrumb(pens.color, kind, crumb, crumbColor(kind, crumb));
    drawCrumb(own.height, kind, crumb, CRUMBS[kind].height);
    if (i % AT_ONCE === 0) yield;
  }
  // Auf einem Blatt liegt es höher als auf dem Käse daneben.
  merge(pens.height, own.height, 'lighter', 1);
  yield;
}
