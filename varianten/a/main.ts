import lilita from '@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2?url';
import { flour, hero } from '../spiel/hero';
import { box, ell, lg, line, path, put, random, range, RASHER, star, strip } from '../spiel/svg';
import { setTheme, type Art } from '../spiel/theme';

// A: Comic. Dicke dunkle Umrisse, knallige Farben, harte Schatten, draußen auf der Piazza.
const INK = '#2b1538';
const o = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shine = (d: string, w = 6) => line(d, '#ffffff', w, 'opacity=".9"');

const TOMATO = 'M50 25C74 12 94 32 92 56C90 80 71 92 50 92S10 80 8 56C6 32 26 12 50 25Z';
const CAP = 'M6 54C6 26 26 10 50 10S94 26 94 54C94 62 84 64 50 64S6 62 6 54Z';
const icons: Record<string, string> = {
  tomato: `<clipPath id="at"><path d="${TOMATO}"/></clipPath>${path(TOMATO, '#ff3d2e')}<g clip-path="url(#at)">${path('M96 30C92 74 60 88 10 78V100H100Z', '#d11f2f')}</g>${path(TOMATO, 'none', o(6))}
    ${path('M50 30L36 38L34 27L20 24L35 17L40 6L50 15L62 6L65 18L80 24L66 28L63 38Z', '#4fc83c', o(5))}${shine('M20 52C20 45 23 40 27 37', 7)}`,
  mushroom: `${path('M36 58C38 74 32 82 34 88C38 95 62 95 66 88C68 82 62 74 64 58Z', '#fff1d6', o(6))}${path('M56 62C56 76 60 82 58 90C64 90 66 88 65 84C64 78 60 72 61 62Z', '#e5c79e')}
    <clipPath id="am"><path d="${CAP}"/></clipPath>${path(CAP, '#c97b3f')}<g clip-path="url(#am)">${path('M100 20C92 48 60 56 0 50V70H100Z', '#9c5427')}${ell(34, 30, 17, 13, '#ffe0b0')}${ell(63, 24, 12, 9, '#ffe0b0')}${ell(76, 42, 14, 11, '#ffe0b0')}${ell(50, 44, 9, 7, '#ffe0b0')}</g>${path(CAP, 'none', o(6))}`,
  cheese: `${path('M7 50L70 18C84 22 93 34 93 48V50Z', '#ffe768', o(6))}${path('M7 50H93V84H7Z', '#ffc21f', o(6))}${path('M10 74H90V81H10Z', '#f09a12')}
    ${ell(30, 65, 17, 15, '#e08a0c', o(4))}${ell(66, 72, 13, 11, '#e08a0c', o(4))}${ell(66, 36, 15, 8, '#f0a81c', o(4))}${path('M84 50C78 50 77 60 86 62H93V50Z', '#e08a0c', o(4))}${shine('M16 56H22', 5)}`,
  bacon: `<g transform="rotate(-22 50 50)"><clipPath id="ab"><path d="${RASHER}"/></clipPath>${path(RASHER, '#ff5b4d')}<g clip-path="url(#ab)">${line(strip(36), '#ffd9b8', 8)}${line(strip(53), '#ffd9b8', 7)}${line(strip(70), '#c4262e', 11)}</g>${path(RASHER, 'none', o(6))}</g>`,
  mold: `${path(star(50, 50, 9, 47, 33, 0.2), '#8be32f', o(6))}${ell(50, 52, 52, 50, '#a9f04c')}${path('M74 40C80 70 50 84 30 70C50 96 90 76 74 40Z', '#5bb818')}
    ${ell(38, 48, 15, 18, '#fff', o(4))}${ell(62, 48, 15, 18, '#fff', o(4))}${ell(40, 50, 6, 8, INK)}${ell(60, 50, 6, 8, INK)}${line('M28 34L44 40M72 34L56 40', INK, 5)}${line('M38 70C44 62 56 62 62 70', INK, 5)}`,
};
const DOUGH = { raw: ['#ffe3ab', '#eebd76', '#ff5a45', '#d93328'], half: ['#fbcb79', '#dc9a45', '#f0452f', '#c42a20'], done: ['#ea9a3c', '#b96a1c', '#d63420', '#a51f16'], browned: ['#a95f24', '#743a10', '#98301a', '#6d1c0f'], burnt: ['#46302e', '#251818', '#2e1c1c', '#1c1010'] };
const pizza = (key: keyof typeof DOUGH, sauce = true): Art => {
  const [a, b, c, d] = DOUGH[key];
  return [100, 60, '0 0 100 60', `${ell(50, 33, 88, 42, b!, o(3))}${ell(50, 29, 86, 38, a!)}${sauce ? ell(50, 28, 72, 29, d!) + ell(50, 29.5, 69, 25, c!) + line('M26 26C30 21 36 19 42 18', '#fff', 2.5, 'opacity=".55"') : ell(50, 28, 70, 28, b!) + ell(50, 29.5, 68, 25, '#fbd793')}`];
};
const dough = (w: number, h: number, shine: boolean): Art => [100, 60, '0 0 100 60', `${ell(50, 32, w, h, '#eebd76', o(3))}${ell(50, 29, w - 3, h - 5, '#ffe3ab')}${shine ? line(`M${50 - w * 0.28} 26C${50 - w * 0.24} 20 ${50 - w * 0.12} 17 50 17`, '#fff', 4) : ell(50 - w * 0.18, 24, w * 0.3, 5, '#fff', 'opacity=".7"')}`];
const ball = (x: number, y: number) => ell(x, y + 2, 42, 38, '#eebd76', o(3)) + ell(x, y - 1, 39, 33, '#ffe3ab') + line(`M${x - 12} ${y - 4}C${x - 10} ${y - 10} ${x - 5} ${y - 13} ${x} ${y - 13}`, '#fff', 4);
const awning = (y: number, h: number) => range(10).map((i) => path(`M${i * 39} ${y}H${i * 39 + 39}V${y + h - 12}C${i * 39 + 39} ${y + h + 3} ${i * 39} ${y + h + 3} ${i * 39} ${y + h - 12}Z`, i % 2 ? '#fff6e6' : '#ff4a3c', o(3))).join('');
const cloud = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${path('M0 30C-22 30-22 4 0 4C4-18 38-20 44 0C66-8 76 30 52 30Z', '#fff', 'opacity=".85"')}</g>`;
const house = (x: number, w: number, top: number, wall: string, roof: string) => {
  const cols = Math.floor(w / 34);
  return path(`M${x} 760V${top}H${x + w}V760Z`, wall) + path(`M${x - 6} ${top + 4}L${x + 8} ${top - 20}H${x + w - 8}L${x + w + 6} ${top + 4}Z`, roof) +
    range(4).map((r) => range(cols).map((c) => box(x + (w / cols) * (c + 0.5) - 8, top + 20 + r * 44, 16, 25, 8, '#5fb3e6')).join('')).join('');
};
const sky = lg('sky', [[0, '#2fa8ff'], [0.65, '#9fe3ff'], [1, '#d8f6ff']]);
const town = house(-14, 98, 420, '#a5dcf7', '#7cc6f0') + house(84, 74, 470, '#bce8fb', '#86cdf3') + house(158, 90, 440, '#a5dcf7', '#7cc6f0') + house(248, 66, 484, '#bce8fb', '#86cdf3') + house(314, 96, 410, '#a5dcf7', '#7cc6f0');
const back = `<defs>${sky}</defs><rect width="390" height="844" fill="url(#sky)"/>${cloud(40, 210, 1.1)}${cloud(270, 270, 1.3)}${cloud(120, 340, 0.8)}${town}`;
const flame = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${path('M-14 0C-18-14-6-18-6-32C4-26 4-18 8-14C10-18 10-20 9-24C18-14 18 0 12 4H-10Z', '#ff8a1f')}${path('M-7 2C-9-7-2-9-1-17C5-11 9-4 5 3Z', '#ffe14d')}</g>`;
const slot = (x: number) => path(`M${x - 43} 124V44C${x - 43} 14 ${x - 26} 5 ${x} 5S${x + 43} 14 ${x + 43} 44V124Z`, '#5a1d45', o(4)) + path(`M${x - 41} 92H${x + 41}V122H${x - 41}Z`, '#ff9f2e') + path(`M${x - 41} 92H${x + 41}V98H${x - 41}Z`, '#ffd24a') + flame(x - 24, 92, 0.5) + flame(x, 92, 0.65) + flame(x + 25, 92, 0.5);
const rnd = random(7);
const can = path('M12 168V214C12 232 86 232 86 214V168Z', '#dfe7ef', o(4)) + path('M13 180C20 192 78 192 85 180V212C78 226 20 226 13 212Z', '#ff4a3c') + path('M66 189C76 187 82 184 85 180V212C82 218 74 221 66 222Z', '#c9242c') + path('M12 168V214C12 232 86 232 86 214V168', 'none', o(4)) + ell(49, 167, 74, 38, '#f4f8fc', o(4)) + ell(49, 168, 60, 27, '#e3352a', o(3));
const front = `${box(0, 0, 390, 131, 0, '#ff8a4f')}${range(6).map((r) => range(8).map((c) => box(c * 52 - (r % 2) * 26, r * 22, 50, 20, 4, (c * 3 + r) % 4 ? '#f77a3f' : '#ffa266')).join('')).join('')}${line('M0 1H390', INK, 4)}${[54, 148, 242].map(slot).join('')}
  ${box(0, 130, 390, 132, 0, '#ffb651')}${line('M0 131H390', INK, 4)}${path('M0 133H390V139H0Z', '#ffd68a')}${line('M0 176H390M0 218H390', '#e08d2c', 3)}${line('M30 152H70M300 196H350M110 240H160', '#e08d2c', 3)}
  ${box(98, 142, 184, 104, 14, '#4a90b8', o(4))}${box(98, 138, 184, 104, 14, '#e9f7ff', o(4))}${flour(190, 184, 82, 34, 46, '#b9dff0', rnd)}
  ${box(290, 138, 92, 106, 10, '#2f6fe0', o(4))}${box(297, 145, 78, 72, 7, '#1c3f96')}${ball(315, 166)}${ball(357, 166)}${ball(336, 194)}${path('M292 208H380V236C380 240 378 242 374 242H298C294 242 292 240 292 236Z', '#4b8dff')}${line('M292 208H380', INK, 3)}${can}`;
const entry = (fill: string, dark: string): Art => [84, 48, '0 0 84 48', box(2, 4, 80, 42, 10, dark, o(2.5)) + box(3.2, 5, 77.6, 36, 9, fill)];
const button = (fill: string, dark: string): Art => [208, 60, '0 0 208 60', box(4, 8, 200, 50, 18, dark, o(4)) + box(6, 6, 196, 44, 16, fill) + box(16, 10, 176, 9, 5, '#fff', 'opacity=".35"') + box(4, 4, 200, 54, 18, 'none', o(4))];
const base = `<circle r="136" cy="8" fill="${INK}"/><circle r="130" fill="#ffc062" ${o(6)}/><circle r="121" fill="#ffd98c"/><circle r="104" fill="#e23a2a"/><circle r="97" cx="-1" cy="3" fill="#ffd84f"/>${[[-30, 34], [54, -34], [10, 36], [-78, -8], [70, 34], [-20, -78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff0a0"/>`).join('')}`;
const start = `<defs>${sky}</defs><rect width="390" height="844" fill="url(#sky)"/>${cloud(-10, 90, 1.2)}${cloud(300, 130, 1.3)}${cloud(20, 300, 1)}<g transform="translate(0 90)">${town}</g>
  ${path('M0 770H390V844H0Z', '#ffb651')}${line('M0 770H390', INK, 5)}${line('M0 800H70M250 800H390', '#e08d2c', 3)}${awning(0, 62)}${hero(icons, base, 195, 206, 0.92)}
  ${put(icons.tomato!, 46, 118, 62, -20)}${put(icons.cheese!, 344, 104, 66, 14)}${put(icons.bacon!, 350, 292, 66, 20)}${put(icons.mushroom!, 40, 290, 62, -14)}`;

setTheme({
  name: 'Comic', page: '#2fa8ff', radius: 9,
  font: { fontFamily: 'Lilita', fontStyle: 'normal' }, titleFont: { fontFamily: 'Lilita', fontStyle: 'normal' }, fonts: [['Lilita', lilita]],
  title: { size: 66, color: '#ffe14d', stroke: INK, strokeWidth: 14, shadow: INK, shadowY: 5 }, hint: INK, version: INK,
  text: { label: INK, box: '#ffffff', can: '#ffffff', oven: '#ffd9a0', shovel: INK, wish: INK, slip: INK, load: '#7a5a86', alarm: '#d11f2f', open: INK, mark: '#ffffff', light: '#ffffff', stroke: INK, good: '#a8f55a', bad: '#ff9d8f', star: '#ffe14d', money: '#ffe14d', switchOn: INK, switchOff: '#6d5a78' },
  color: { badgeLine: 0x2b1538, money: 0x2b1538, moneyLine: 0xffffff, alarm: 0xff2d3d, bar: 0xffffff, barLit: 0xffe14d, barLine: 0x2b1538, barLineLit: 0x2b1538, pointer: 0x2b1538, pointerLit: 0xd11f2f, frame: 0x2b1538, frameLit: 0x2b1538, trail: 0xffffff, splat: 0xffffff, mold: 0x8be32f },
  stages: { raw: { badge: 0xfff1d6, tint: 0xffffff, symbol: '✕', ink: INK }, half: { badge: 0xffd35c, tint: 0xfff0d8, symbol: '½', ink: INK }, done: { badge: 0xff9a2e, tint: 0xf0c79a, symbol: '✓', ink: INK }, browned: { badge: 0xa0521d, tint: 0xb98a62, symbol: '✓✓', ink: '#ffffff' }, burnt: { badge: 0x2c2028, tint: 0x4a3a3c, symbol: '✕', ink: '#ff8f7a' } },
  art: {
    ...Object.fromEntries(Object.entries(icons).map(([k, svg]) => [k, [48, 48, '0 0 100 100', svg] as Art])),
    back: [390, 844, '0 0 390 844', back], start: [390, 844, '0 0 390 844', start], front: [390, 262, '0 0 390 262', front],
    head: [390, 120, '0 0 390 120', awning(0, 116)],
    slip: [382, 100, '0 0 382 100', box(4, 6, 374, 92, 14, '#e4c79c', o(4)) + box(4, 3, 374, 90, 14, '#fffaf0', o(4))],
    'entry-open': entry('#ffe9bf', '#eac98a'), 'entry-done': entry('#35b34a', '#1f8436'), 'entry-mistake': entry('#f0384a', '#b01c33'),
    wish: [84, 30, '0 0 84 30', box(2, 3, 80, 24, 8, '#fffaf0', o(3))],
    dough0: dough(42, 38, true), dough1: dough(54, 35, true), dough2: dough(66, 34, false), dough3: pizza('raw', false),
    ...Object.fromEntries((Object.keys(DOUGH) as (keyof typeof DOUGH)[]).map((k) => [`pizza-${k}`, pizza(k)])),
    ladle: [70, 66, '0 0 70 66', line('M28 42L58 8', INK, 12) + line('M28 42L58 8', '#c9d4e0', 6) + ell(21, 49, 38, 28, '#dfe7ef', o(4)) + ell(21, 47, 28, 17, '#ff5a45', o(2.5))],
    shovel: [60, 72, '0 0 60 72', line('M30 36V50', INK, 14) + line('M30 36V49', '#c0702c', 8) + path('M8 7Q30 1 52 7Q55 8 55 12V25Q55 30 49 32L36 37V41H24V37L11 32Q5 30 5 25V12Q5 8 8 7Z', '#f0b061', o(4)) + line('M13 13C20 10 27 9 34 9', '#ffe0b0', 3) + line('M20 18V28M30 18V31M40 18V28', '#c98138', 2)],
    place: [92, 94, '0 0 92 94', box(4, 8, 84, 85, 16, '#d98a00', o(4)) + box(4, 4, 84, 85, 16, '#ffd22e', o(4)) + box(12, 9, 68, 8, 4, '#fff', 'opacity=".5"')],
    arrow: [34, 42, '0 0 34 42', path('M17 3L31 19H23V38H11V19H3Z', '#ffe14d', o(4))],
    'switch-on': button('#ffe14d', '#e09a00'), 'switch-off': button('#d9d3e2', '#a79db5'),
    panel: [354, 220, '0 0 354 220', box(5, 9, 344, 207, 24, '#1a0b24') + box(5, 5, 344, 204, 24, '#7b3fc4', `stroke="#fff" stroke-width="5"`)],
  },
});
void import('../spiel/main');
