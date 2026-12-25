/** Kleine Helfer zum Zeichnen. */
export const lg = (id: string, stops: [number, string, number?][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stop(stops)}</linearGradient>`;
export const rg = (id: string, stops: [number, string, number?][], cx = 0.35, cy = 0.3, r = 0.75) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stop(stops)}</radialGradient>`;
const stop = (stops: [number, string, number?][]) =>
  stops.map(([at, color, alpha = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('');
export const ell = (cx: number, cy: number, w: number, h: number, fill: string, more = '') =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="${fill}" ${more}/>`;
export const box = (x: number, y: number, w: number, h: number, r: number, fill: string, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
export const path = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d: string, color: string, width: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** Setzt ein Bild mit der Zeichenfläche 100 × 100 an eine Stelle. */
export const put = (inner: string, x: number, y: number, size: number, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size / 100}) translate(-50 -50)">${inner}</g>`;
export const wave = (y: number, a = 15) => `M10 ${y}C22 ${y - a} 37 ${y - a} 50 ${y}S78 ${y + a} 90 ${y}`;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Stern oder Zackenkreis. */
export const star = (cx: number, cy: number, tips: number, outer: number, inner: number, turn = 0) =>
  'M' + range(tips * 2).map((i) => {
    const a = (i * Math.PI) / tips + turn; const r = i % 2 ? inner : outer;
    return `${(cx + Math.sin(a) * r).toFixed(1)} ${(cy - Math.cos(a) * r).toFixed(1)}`;
  }).join('L') + 'Z';
export const rays = (cx: number, cy: number, n: number, r: number) =>
  range(n).map((i) => {
    const p = (k: number) => `${(cx + Math.sin((k * Math.PI) / n) * r).toFixed(1)} ${(cy - Math.cos((k * Math.PI) / n) * r).toFixed(1)}`;
    return `M${cx} ${cy}L${p(2 * i)}L${p(2 * i + 1)}Z`;
  }).join('');
export function random(seed: number) {
  let s = seed;
  return (min = 0, max = 1) => { s = (s * 16807) % 2147483647; return min + (s / 2147483647) * (max - min); };
}
/** Umriss einer Speckscheibe. */
export const RASHER = 'M8 29C22 14 37 14 50 29C63 44 78 44 92 29V71C78 86 63 86 50 71C37 56 22 56 8 71Z';
export const strip = (y: number) => `M4 ${y}C22 ${y - 16} 37 ${y - 16} 50 ${y}S78 ${y + 16} 96 ${y}`;
