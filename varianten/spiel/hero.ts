import { put, range } from './svg';
/** Pizza von oben für den Startbildschirm. */
export function hero(icons: Record<string, string>, base: string, cx: number, cy: number, size: number) {
  const place: [string, number, number, number, number][] = [
    ['tomato', -62, -44, 62, -12], ['mushroom', 28, -70, 58, 14], ['bacon', 72, -4, 66, 40], ['cheese', -6, -6, 58, 0],
    ['tomato', 40, 58, 60, 16], ['mushroom', -74, 28, 56, -18], ['bacon', -22, 66, 64, -24],
  ];
  return `<g transform="translate(${cx} ${cy}) scale(${size})">${base}${place.map(([k, x, y, s, a]) => put(icons[k]!, x, y, s, a)).join('')}</g>`;
}
export const flour = (cx: number, cy: number, w: number, h: number, n: number, color: string, rnd: (a?: number, b?: number) => number) =>
  range(n).map(() => `<circle cx="${(cx + rnd(-w, w)).toFixed(1)}" cy="${(cy + rnd(-h, h)).toFixed(1)}" r="${rnd(0.5, 1.8).toFixed(1)}" fill="${color}"/>`).join('');
