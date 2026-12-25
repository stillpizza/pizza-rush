import jost from '@fontsource/jost/files/jost-latin-700-normal.woff2?url';
import shrikhand from '@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff2?url';
import { flour, hero } from '../spiel/hero';
import { box, ell, line, path, put, random, range, RASHER, rays, star, strip } from '../spiel/svg';
import { setTheme, type Art } from '../spiel/theme';

// B: Retro-Plakat. Fünf Druckfarben, keine Umrisse, geometrische Formen, Sonnenstrahlen und Rasterpunkte.
const RED = '#d63a2a', DEEP = '#a82419', CREAM = '#f7e8c9', SAND = '#e6cf9f', GOLD = '#efaa2d', OCHRE = '#c97c1b', GREEN = '#12594a', PINE = '#0d463a', INK = '#2a1b18', LEAF = '#9cc25a';
const dots = (id: string, color: string, r: number) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="${r}" fill="${color}"/></pattern>`;
const halves = (id: string, shape: string, light: string, dark: string, cut: string) => `<clipPath id="${id}"><path d="${shape}"/></clipPath>${path(shape, light)}<g clip-path="url(#${id})">${path(cut, dark)}</g>`;

const icons: Record<string, string> = {
  tomato: `${halves('bt', 'M50 14A40 38 0 0 1 50 92A40 38 0 0 1 50 14Z', '#ea4a35', DEEP, 'M50 0H100V100H50C68 76 68 34 50 14Z')}${path(star(50, 20, 5, 25, 8, 0.3), LEAF)}${path('M46 4H54V20H46Z', LEAF)}${path('M18 52A32 32 0 0 1 30 30L35 35A25 25 0 0 0 26 52Z', '#f79a7d')}`,
  mushroom: `${halves('bs', 'M37 48H63V80A13 12 0 0 1 37 80Z', CREAM, SAND, 'M52 40H70V100H52Z')}${halves('bm', 'M6 56A44 46 0 0 1 94 56Z', '#d69a5c', '#a96a33', 'M50 0H100V60H50C66 44 64 24 50 10Z')}<circle cx="32" cy="38" r="8" fill="${CREAM}"/><circle cx="54" cy="25" r="6" fill="${CREAM}"/><circle cx="73" cy="42" r="7" fill="${CREAM}"/>`,
  cheese: `${path('M6 52L74 16L94 52Z', '#fbd06a')}${path('M6 52H94V86H6Z', GOLD)}${path('M60 52H94V86H50Z', '#dc9120')}<circle cx="28" cy="69" r="9" fill="${OCHRE}"/><circle cx="56" cy="64" r="6" fill="${OCHRE}"/><circle cx="77" cy="74" r="7" fill="${OCHRE}"/><circle cx="68" cy="37" r="7" fill="${GOLD}"/>`,
  bacon: `<g transform="rotate(-22 50 50)"><clipPath id="bb"><path d="${RASHER}"/></clipPath>${path(RASHER, '#e2543f')}<g clip-path="url(#bb)">${line(strip(37), '#f9d3b0', 9)}${line(strip(55), '#f9d3b0', 5)}${line(strip(69), '#8f1f1a', 10)}</g></g>`,
  mold: `${path(star(50, 50, 12, 47, 32), '#c6dc3a')}<circle cx="50" cy="50" r="27" fill="#8fae1f"/><circle cx="40" cy="45" r="7" fill="${CREAM}"/><circle cx="60" cy="45" r="7" fill="${CREAM}"/><circle cx="41" cy="46" r="3.5" fill="${INK}"/><circle cx="59" cy="46" r="3.5" fill="${INK}"/>${path('M37 65A13 11 0 0 1 63 65Z', INK)}`,
};
const DOUGH = { raw: [CREAM, SAND, '#ea4a35'], half: ['#f0c983', '#d09f4f', '#d63a2a'], done: ['#dc9a45', '#a9661f', '#b92d20'], browned: ['#96551f', '#653410', '#7f2015'], burnt: ['#3a2824', '#1f1413', '#241614'] };
const under = (w: number, h: number, a: string, b: string) => ell(50, 33, w, h - 4, b) + ell(50, 29, w, h - 6, a);
const pizza = (key: keyof typeof DOUGH, sauce = true): Art => {
  const [a, b, c] = DOUGH[key];
  return [100, 60, '0 0 100 60', under(88, 42, a!, b!) + ell(50, 29, 72, 27, sauce ? c! : b!) + (sauce ? path('M50 15.5A36 13.5 0 0 1 50 42.5C62 36 62 22 50 15.5Z', INK, 'opacity=".13"') : '')];
};
const dough = (w: number, h: number): Art => [100, 60, '0 0 100 60', under(w, h, CREAM, '#cfae74')];
const ball = (x: number, y: number) => ell(x, y + 3, 38, 33, SAND) + ell(x, y, 38, 32, CREAM);
const zigzag = (y: number, n: number, w: number, h: number) => `M0 ${y}` + range(n).map((i) => `L${(i + 0.5) * w} ${y + h}L${(i + 1) * w} ${y}`).join('');
const back = `<defs>${dots('d', '#0a3a30', 2.2)}</defs><rect width="390" height="844" fill="${GREEN}"/>${path(rays(195, 600, 22, 700), '#1a6856')}<rect y="470" width="390" height="112" fill="url(#d)" opacity=".5"/><rect y="530" width="390" height="60" fill="url(#d)"/>`;
const slot = (x: number) => path(`M${x - 43} 126V48A43 43 0 0 1 ${x + 43} 48V126Z`, INK) + path(`M${x - 34} 94A34 34 0 0 1 ${x + 34} 94Z`, '#7a2316') + path(`M${x - 22} 94A22 22 0 0 1 ${x + 22} 94Z`, RED) + box(x - 43, 94, 86, 32, 0, GOLD) + path(`M${x} 94H${x + 43}V126H${x}Z`, '#dc9120');
const rnd = random(5);
const front = `<defs>${dots('d2', DEEP, 1.7)}</defs><rect width="390" height="131" fill="${RED}"/><rect width="390" height="131" fill="url(#d2)" opacity=".55"/><rect width="390" height="5" fill="${CREAM}"/>${[54, 148, 242].map(slot).join('')}
  <rect y="130" width="390" height="132" fill="${CREAM}"/>${range(20).map((i) => box(i * 20, 130, 10, 132, 0, '#efdcb4')).join('')}<rect y="130" width="390" height="5" fill="${INK}"/>
  ${box(98, 142, 184, 100, 0, GOLD)}${path('M190 142H282V242H190C226 214 226 170 190 142Z', '#e39d22')}${flour(190, 186, 84, 40, 40, CREAM, rnd)}
  ${box(290, 142, 92, 100, 0, GREEN)}${box(297, 148, 78, 68, 0, PINE)}${ball(316, 167)}${ball(356, 167)}${ball(336, 194)}
  ${box(12, 168, 74, 58, 0, RED)}${ell(49, 226, 74, 22, RED)}${path('M49 168H86V226A37 11 0 0 1 49 237Z', DEEP)}${path('M12 192H86V224A37 11 0 0 1 12 224Z', CREAM)}${ell(49, 167, 74, 34, INK)}${ell(49, 167, 62, 25, '#ea4a35')}`;
const flat = (w: number, h: number, fill: string, dark = ''): Art => [w, h, `0 0 ${w} ${h}`, box(0, 0, w, h, 0, fill) + (dark ? path(`M${w * 0.72} 0H${w}V${h}H${w * 0.62}Z`, dark) : '')];
const base = `<circle r="132" cx="6" cy="8" fill="${INK}" opacity=".9"/><circle r="130" fill="${GOLD}"/>${path('M0 -130A130 130 0 0 1 0 130C70 70 70 -70 0 -130Z', OCHRE)}<circle r="106" fill="${RED}"/><circle r="98" fill="#fbe3a4"/>${path('M0 -98A98 98 0 0 1 0 98C50 50 50 -50 0 -98Z', '#f6d584')}`;
const start = `<defs>${dots('d', DEEP, 2)}</defs><rect width="390" height="844" fill="${RED}"/>${path(rays(195, 168, 18, 900), '#c22f20')}<rect y="700" width="390" height="70" fill="url(#d)"/><rect y="764" width="390" height="80" fill="${GREEN}"/><rect y="758" width="390" height="7" fill="${CREAM}"/>
  <circle cx="195" cy="168" r="142" fill="${CREAM}"/>${hero(icons, base, 195, 168, 0.92)}`;

setTheme({
  name: 'Retro-Plakat', page: '#12594a', radius: 0,
  font: { fontFamily: 'JostFett', fontStyle: 'normal' }, titleFont: { fontFamily: 'Shrikhand', fontStyle: 'normal' }, fonts: [['JostFett', jost], ['Shrikhand', shrikhand]],
  title: { size: 62, color: CREAM, stroke: INK, strokeWidth: 0, shadow: INK, shadowY: 4 }, hint: CREAM, version: CREAM,
  text: { label: INK, box: CREAM, can: RED, oven: SAND, shovel: INK, wish: INK, slip: INK, load: '#7c5b3c', alarm: RED, open: INK, mark: CREAM, light: CREAM, stroke: INK, good: '#d3e87a', bad: '#ffb39c', star: '#fbd06a', money: INK, switchOn: INK, switchOff: SAND },
  color: { badgeLine: 0x2a1b18, money: 0xefaa2d, moneyLine: 0xefaa2d, alarm: 0xff5a45, bar: 0xf7e8c9, barLit: 0xefaa2d, barLine: 0xf7e8c9, barLineLit: 0xf7e8c9, pointer: 0x2a1b18, pointerLit: 0xa82419, frame: 0x2a1b18, frameLit: 0x2a1b18, trail: 0xf7e8c9, splat: 0xf7e8c9, mold: 0xc6dc3a },
  stages: { raw: { badge: 0xffffff, tint: 0xffffff, symbol: '✕', ink: INK }, half: { badge: 0xf3c96b, tint: 0xf6e6c8, symbol: '½', ink: INK }, done: { badge: 0xdc8a2a, tint: 0xe0b98c, symbol: '✓', ink: INK }, browned: { badge: 0x8a4a1c, tint: 0xad8058, symbol: '✓✓', ink: CREAM }, burnt: { badge: 0x2a1b18, tint: 0x44322c, symbol: '✕', ink: '#ffb39c' } },
  art: {
    ...Object.fromEntries(Object.entries(icons).map(([k, svg]) => [k, [48, 48, '0 0 100 100', svg] as Art])),
    back: [390, 844, '0 0 390 844', back], start: [390, 844, '0 0 390 844', start], front: [390, 262, '0 0 390 262', front],
    head: [390, 120, '0 0 390 120', `<rect width="390" height="106" fill="${RED}"/>${path(zigzag(105, 26, 15, 9) + 'Z', RED)}`],
    slip: [378, 96, '0 0 378 96', `<rect width="378" height="96" fill="${CREAM}"/><rect x="6" y="39" width="366" height="1.5" fill="${INK}"/>`],
    'entry-open': flat(84, 44, SAND), 'entry-done': flat(84, 44, GREEN), 'entry-mistake': flat(84, 44, RED),
    wish: flat(82, 26, CREAM), dough0: dough(42, 38), dough1: dough(54, 36), dough2: dough(66, 36), dough3: pizza('raw', false),
    ...Object.fromEntries((Object.keys(DOUGH) as (keyof typeof DOUGH)[]).map((k) => [`pizza-${k}`, pizza(k)])),
    ladle: [70, 66, '0 0 70 66', line('M28 42L58 8', '#8d8276', 7) + ell(21, 49, 38, 28, '#b9ad9d') + ell(21, 47, 28, 17, '#ea4a35')],
    shovel: [60, 72, '0 0 60 72', box(25, 30, 10, 26, 0, OCHRE) + path('M8 7Q30 1 52 7Q55 8 55 12V25Q55 30 49 32L36 37V41H24V37L11 32Q5 30 5 25V12Q5 8 8 7Z', CREAM) + path('M30 4Q46 4 52 7Q55 8 55 12V25Q55 30 49 32L36 37V41H30Z', SAND)],
    place: [86, 86, '0 0 86 86', box(0, 0, 86, 86, 0, GOLD) + path('M60 0H86V86H50Z', '#dc9120')],
    arrow: [34, 42, '0 0 34 42', path('M17 3L32 20H23V38H11V20H2Z', CREAM) + path('M17 3L32 20H23V38H17Z', GOLD)],
    'switch-on': flat(200, 52, GOLD, '#dc9120'), 'switch-off': flat(200, 52, DEEP),
    panel: [346, 210, '0 0 346 210', box(0, 0, 346, 210, 0, GOLD) + `<rect x="8" y="8" width="330" height="194" fill="none" stroke="${INK}" stroke-width="3"/>`],
  },
});
void import('../spiel/main');
