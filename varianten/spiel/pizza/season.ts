import type { Drop, Splash } from '../core/season';
import { isOil, isSeasoning, type Seasoning } from '../core/ingredients';
import { release } from './canvas';
import { FIELD, type Steps } from './relief';

type Pen = CanvasRenderingContext2D;
/** Öl scheint durch, Krümel nicht. Deshalb zwei Bilder. */
export interface SeasonPens {
  readonly oil: Pen;
  readonly bits: Pen;
}

const OIL: Partial<Record<Seasoning, { rim: string; core: string }>> = {
  'chili-oil': { rim: '#a81c02', core: '#f0520f' },
  'garlic-oil': { rim: '#a06c04', core: '#fbc92c' },
};
const BITS: Record<Seasoning, readonly string[]> = {
  'chili-oil': ['#8e1006', '#b51c0a', '#ffd98a'],
  'garlic-oil': ['#fff6dc', '#ffeec2', '#f3d594'],
  chili: ['#e8341a', '#ff6a36', '#a5160a', '#ff4a20', '#ffd982', '#ff5a2c', '#7a0d06', '#ffc861'],
  oregano: ['#5f8430', '#7da243', '#37521c', '#4c6d27', '#93b257', '#6b7f3a'],
};
export const bitColor = (kind: Seasoning, { tone }: Drop) =>
  BITS[kind][Math.floor(tone * BITS[kind].length)]!;

function trail(pen: Pen, color: string, { x, y, size, from }: Drop, less: number): void {
  if (from) {
    pen.strokeStyle = color;
    pen.lineCap = 'round';
    pen.lineWidth = Math.max(0.6, (size + from.size) - less * 2);
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    pen.lineTo(x, y);
    pen.stroke();
    return;
  }
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, Math.max(0.5, size - less), 0, Math.PI * 2);
  pen.fill();
}

function crumb(pen: Pen, kind: Seasoning, drop: Drop): void {
  const { x, y, size, turn, tone } = drop;
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  pen.fillStyle = bitColor(kind, drop);
  pen.beginPath();
  const long = kind === 'oregano' ? 1.7 : kind === 'garlic-oil' ? 1.15 : 1.35;
  const wide = kind === 'garlic-oil' ? 0.95 : 0.62 + (tone * 7 % 1) * 0.3;
  pen.moveTo(-size * long, size * 0.1);
  pen.lineTo(-size * 0.2, -size * wide);
  pen.lineTo(size * long, -size * 0.15);
  pen.lineTo(size * 0.25, size * wide);
  pen.closePath();
  pen.fill();
  pen.restore();
}

/** @param glint Glanzlicht, solange das Öl noch nicht mit der Pizza beleuchtet ist */
export function drawDrop(pens: SeasonPens, kind: Seasoning, drop: Drop, glint = false): void {
  if (drop.bit) return crumb(pens.bits, kind, drop);
  const { rim, core } = OIL[kind]!;
  const { oil } = pens;
  trail(oil, core, drop, 1);
  // Der dunklere Rand liegt unter allem, sonst bekäme jeder Abschnitt einen eigenen.
  oil.globalCompositeOperation = 'destination-over';
  trail(oil, rim, drop, 0);
  oil.globalCompositeOperation = 'source-over';
  if (!glint) return;
  const shift = drop.size * 0.35;
  // Ein Stück zurück, denn der neue Abschnitt deckt das Ende des vorigen Glanzes zu.
  const back = drop.from && { x: 2 * drop.from.x - drop.x, y: 2 * drop.from.y - drop.y };
  const from = back && { x: back.x - shift, y: back.y - shift, size: 0.45 };
  trail(oil, 'rgba(255,255,255,.75)', { ...drop, x: drop.x - shift, y: drop.y - shift, size: drop.size * 0.16 + 0.3, from }, 0);
}

export interface SeasonLayer {
  readonly oil: Uint8ClampedArray;
  readonly bits: Uint8ClampedArray;
}

export function* drawSeason(splashes: readonly Splash[], size: number): Steps<SeasonLayer> {
  const pen = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.scale(size / FIELD, size / FIELD);
    context.translate(FIELD / 2, FIELD / 2);
    return context;
  };
  const pens = { oil: pen(), bits: pen() };
  for (const { kind, drops } of [...splashes].sort((a, b) => +isOil(b.kind) - +isOil(a.kind))) {
    if (!isSeasoning(kind)) continue;
    for (const [i, drop] of drops.entries()) {
      drawDrop(pens, kind, drop);
      if (i % 60 === 0) yield;
    }
  }
  const oil = pens.oil.getImageData(0, 0, size, size).data;
  yield;
  const bits = pens.bits.getImageData(0, 0, size, size).data;
  release(pens.oil.canvas, pens.bits.canvas);
  return { oil, bits };
}
