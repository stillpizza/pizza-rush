import fredoka from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2?url';
import fredokaBold from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import { flour, hero } from '../spiel/hero';
import { box, ell, lg, line, path, put, random, range, RASHER, rg, star, strip } from '../spiel/svg';
import { setTheme, type Art } from '../spiel/theme';

// C: Plastisch. Weiches Licht, runde Formen, warme Backstube mit Steinofen, Holz und Glut.
const INK = '#3b1d10', CREAM = '#fff1d8';
const clip = (id: string, d: string, inner: string) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const glow = (id: string, color: string, a = 1) => rg(id, [[0, color, a], [1, color, 0]], 0.5, 0.5, 0.5);
const TOMATO = 'M50 20C76 9 95 32 93 57C91 81 71 93 50 93S9 81 7 57C5 32 24 9 50 20Z';
const CAP = 'M5 55C5 26 26 9 50 9S95 26 95 55C95 65 80 66 50 66S5 65 5 55Z';
const icons: Record<string, string> = {
  tomato: `<defs>${rg('t1', [[0, '#ff9a72'], [0.3, '#f8422b'], [0.72, '#cf1b14'], [1, '#7d0a0c']], 0.34, 0.3, 0.8)}${glow('t2', '#ffffff', 0.95)}${lg('t3', [[0, '#9fd84f'], [1, '#2f7d22']])}${glow('t4', '#ff8a5c', 0.7)}</defs>
    ${path(TOMATO, 'url(#t1)')}${clip('tc', TOMATO, ell(66, 88, 60, 26, 'url(#t4)') + ell(50, 25, 56, 24, '#6d0a0a', 'opacity=".35"'))}${ell(30, 42, 24, 30, 'url(#t2)', 'transform="rotate(25 30 42)"')}
    ${path('M50 27C42 40 34 40 30 38C34 33 34 29 33 26C26 28 20 25 17 21C27 20 34 14 42 17L46 6H54L57 17C66 13 74 20 83 21C80 26 73 28 66 26C66 30 67 34 70 38C64 41 57 39 50 27Z', 'url(#t3)')}${line('M24 21C32 21 38 19 44 20M58 20C64 18 70 20 76 22', '#d5f29a', 2.2, 'opacity=".8"')}`,
  mushroom: `<defs>${rg('m1', [[0, '#f3cf9f'], [0.35, '#c88a55'], [0.75, '#94572c'], [1, '#56290f']], 0.36, 0.22, 0.85)}${lg('m2', [[0, '#c9a57c'], [0.3, '#fff3df'], [0.6, '#f3dcbb'], [1, '#a98058']], 1, 0)}${glow('m3', '#ffffff', 0.85)}</defs>
    ${path('M36 54C39 70 31 80 34 88C38 96 62 96 66 88C69 80 61 70 64 54Z', 'url(#m2)')}${ell(50, 61, 60, 15, '#6e4423')}${ell(50, 63, 40, 9, '#4a2a13', 'opacity=".5"')}${path(CAP, 'url(#m1)')}${ell(34, 26, 34, 18, 'url(#m3)', 'transform="rotate(-24 34 26)"')}
    ${ell(62, 28, 9, 5, '#f6dcb6', 'opacity=".55"')}${ell(76, 42, 8, 6, '#f6dcb6', 'opacity=".4"')}${ell(48, 44, 9, 5, '#f6dcb6', 'opacity=".45"')}`,
  cheese: `<defs>${lg('c1', [[0, '#fff3a8'], [1, '#ffcf45']])}${lg('c2', [[0, '#ffd34f'], [0.5, '#f7ab1e'], [1, '#c9720c']])}${rg('c3', [[0, '#a8570a'], [0.7, '#d98512'], [1, '#ffdf7a']], 0.45, 0.35, 0.62)}</defs>
    ${path('M8 49C6 47 8 45 11 43L66 17C70 15 74 16 77 18C87 25 93 36 94 47V51H8Z', 'url(#c1)')}${path('M6 50H94V79C94 84 91 87 86 87H14C9 87 6 84 6 79Z', 'url(#c2)')}${line('M8 51H92', '#fff6c4', 2.5)}
    ${ell(28, 68, 18, 17, 'url(#c3)')}${ell(58, 75, 12, 11, 'url(#c3)')}${ell(76, 64, 15, 14, 'url(#c3)')}${ell(65, 34, 17, 8, 'url(#c3)')}${ell(40, 41, 10, 4.5, 'url(#c3)')}`,
  bacon: `<g transform="rotate(-22 50 50)"><defs>${lg('b1', [[0, '#e8604a'], [0.28, '#b02a22'], [0.5, '#8a1a17'], [0.72, '#c93a2d'], [1, '#7d1512']], 1, 0)}${lg('b2', [[0, '#ffe9cf'], [0.5, '#e6b184'], [1, '#ffe2c0']], 1, 0)}</defs>${path(RASHER, 'url(#b1)')}${clip('bc', RASHER, `<g stroke-linecap="butt">${line(strip(37), '#7a1512', 12, 'opacity=".45"')}${line(strip(36), '#fbdcb8', 9)}${line(strip(56), '#7a1512', 9, 'opacity=".45"')}${line(strip(55), '#f3c79d', 6)}${line(strip(29), '#ffb7a0', 3)}${line(strip(72), '#4f0b0b', 6, 'opacity=".5"')}</g>${ell(29, 28, 22, 8, '#fff', 'opacity=".4"')}`)}</g>`,
  mold: `<defs>${rg('s1', [[0, '#f0ff9a'], [0.35, '#a4d92e'], [0.8, '#4f8f14'], [1, '#27540a']], 0.36, 0.3, 0.8)}${glow('s2', '#d7ff6a', 0.55)}</defs>${ell(50, 50, 100, 100, 'url(#s2)')}${range(10).map((i) => { const a = i * 0.628; const x = 50 + Math.sin(a) * 36, y = 50 - Math.cos(a) * 36; return line(`M50 50L${x} ${y}`, '#5d9c1a', 6) + `<circle cx="${x}" cy="${y}" r="7" fill="url(#s1)"/>`; }).join('')}<circle cx="50" cy="50" r="30" fill="url(#s1)"/>
    ${ell(41, 47, 13, 16, '#fff')}${ell(61, 47, 13, 16, '#fff')}${ell(43, 49, 6, 8, '#1d2a08')}${ell(59, 49, 6, 8, '#1d2a08')}${line('M33 36L45 41M69 36L57 41', '#2c4f0c', 4)}${line('M42 65C46 59 56 59 60 65', '#2c4f0c', 4)}`,
};
const DOUGH = { raw: ['#fffaf0', '#f6dfb4', '#cfa468', '#ff6a4d', '#d42f1e'], half: ['#ffe9bd', '#eabc72', '#b07b34', '#ee4a30', '#b8231a'], done: ['#ffd08a', '#d98f3c', '#8c4e14', '#d8371f', '#941a12'], browned: ['#c98544', '#8e4f1e', '#4d2508', '#9c2c18', '#5f120b'], burnt: ['#6b5348', '#35241d', '#140b08', '#3a211b', '#150b09'] };
const shadow = (w: number) => glow('sh', '#1c0a02', 0.55) + '</defs>' + ell(50, 38, w * 1.12, 26, 'url(#sh)');
const pizza = (key: keyof typeof DOUGH, sauce = true): Art => {
  const [a, b, c, d, e] = DOUGH[key] as [string, string, string, string, string];
  return [100, 60, '0 0 100 60', `<defs>${rg('p1', [[0, a], [0.55, b], [1, c]], 0.4, 0.15, 0.85)}${rg('p2', sauce ? [[0, d], [1, e]] : [[0, a], [1, b]], 0.4, 0.3, 0.8)}${lg('p3', [[0, c], [1, c, 0.5]])}${shadow(88)}${ell(50, 31.5, 88, 41, c)}${ell(50, 29.5, 88, 38, 'url(#p1)')}${ell(50, 28, 75, 29, 'url(#p3)')}${ell(50, 29.5, 72, 26, 'url(#p2)')}
    ${sauce && key !== 'raw' ? [[10, 31], [21, 43], [63, 47.5], [86, 38], [80, 18], [34, 12.5]].map(([x, y]) => ell(x!, y!, 7, 3, c, 'opacity=".6"')).join('') : ''}${sauce ? ell(37, 24, 20, 5, '#fff', 'opacity=".28"') + ell(66, 35, 12, 3, '#fff', 'opacity=".14"') : ''}`];
};
const lump = (x: number, y: number, w: number, h: number) => ell(x, y + 1, w, h, '#c99a5e') + ell(x, y - 0.5, w, h - 2, 'url(#k1)') + ell(x - w * 0.18, y - h * 0.24, w * 0.34, h * 0.2, '#fff', 'opacity=".75"');
const k1 = rg('k1', [[0, '#fffaf0'], [0.55, '#f6dfb4'], [1, '#cfa468']], 0.38, 0.2, 0.85);
const dough = (w: number, h: number): Art => [100, 60, '0 0 100 60', `<defs>${k1}${shadow(w)}${lump(50, 30, w, h)}`];

const rnd = random(11);
const bricks = (y0: number, rows: number, w: number, h: number, colors: string[]) => range(rows).map((r) => range(Math.ceil(390 / w) + 1).map((c) => { const x = c * w - (r % 2) * (w / 2); const color = colors[Math.floor(rnd(0, colors.length - 0.01))]!; return box(x + 1, y0 + r * h + 1, w - 2, h - 2, 3, color) + box(x + 2, y0 + r * h + 1.5, w - 4, 2, 1, '#fff', 'opacity=".12"'); }).join('')).join('');
const wall = `<defs>${rg('w1', [[0, '#f0a050', 0.42], [0.45, '#a85028', 0.22], [1, '#1d0a04', 0.75]], 0.5, 0.42, 0.75)}${glow('w2', '#ffd98f', 0.9)}${lg('w3', [[0, '#1d0a04', 0.6], [0.2, '#1d0a04', 0], [0.8, '#1d0a04', 0], [1, '#1d0a04', 0.5]])}</defs><rect width="390" height="844" fill="#381a10"/>${bricks(100, 25, 56, 26, ['#5c3122', '#54291b', '#643726', '#4c2518'])}`;
const lamp = (x: number, y: number) => line(`M${x} 0V${y}`, '#1c0c06', 3) + path(`M${x - 24} ${y + 20}C${x - 22} ${y + 2} ${x - 9} ${y - 4} ${x} ${y - 4}S${x + 22} ${y + 2} ${x + 24} ${y + 20}Z`, '#2c1710') + line(`M${x - 17} ${y + 10}C${x - 14} ${y + 3} ${x - 8} ${y} ${x - 3} ${y}`, '#8a5a3c', 2.5) + ell(x, y + 20, 48, 9, '#ffe9a8') + ell(x, y + 34, 150, 120, 'url(#w2)', 'opacity=".55"');
const back = `${wall}<rect width="390" height="844" fill="url(#w1)"/>${lamp(101, 158)}${lamp(195, 158)}`;
const slot = (x: number) => path(`M${x - 46} 128V48C${x - 46} 14 ${x - 27} 2 ${x} 2S${x + 46} 14 ${x + 46} 48V128Z`, 'url(#o2)') + path(`M${x - 40} 126V49C${x - 40} 20 ${x - 23} 9 ${x} 9S${x + 40} 20 ${x + 40} 49V126Z`, '#1a0805') + clip(`oc${x}`, `M${x - 40} 126V49C${x - 40} 20 ${x - 23} 9 ${x} 9S${x + 40} 20 ${x + 40} 49V126Z`, ell(x, 96, 130, 120, 'url(#o1)') + box(x - 40, 96, 80, 32, 0, 'url(#o3)') + ell(x, 96, 96, 14, '#ffd27a', 'opacity=".55"'));
const plank = (y: number, h: number, c: string) => box(0, y, 390, h - 1.5, 0, c) + range(5).map(() => { const x = rnd(-20, 330), yy = y + rnd(5, h - 6), l = rnd(40, 120); return line(`M${x.toFixed()} ${yy.toFixed(1)}q${(l / 2).toFixed()} ${rnd(-4, 4).toFixed(1)} ${l.toFixed()} 0`, '#6d3a17', 1.3, 'opacity=".35"'); }).join('') + box(0, y, 390, 1.5, 0, '#ffdca6', 'opacity=".5"');
const front = `<defs>${k1}${rg('o1', [[0, '#ffc04d'], [0.35, '#f0641e', 0.95], [0.75, '#7d1d0a', 0.6], [1, '#1a0805', 0]], 0.5, 0.5, 0.5)}${lg('o2', [[0, '#e9b98e'], [0.4, '#a7623c'], [1, '#6b3218']])}${lg('o3', [[0, '#e07a2c'], [1, '#6e2a10']])}${lg('o4', [[0, '#1d0a04', 0], [1, '#1d0a04', 0.45]])}${lg('f1', [[0, '#fffdf8'], [1, '#dcd3c6']])}${lg('f2', [[0, '#8f99a3'], [0.2, '#f4f8fb'], [0.5, '#b8c1c9'], [0.8, '#eef3f6'], [1, '#6f7982']], 1, 0)}${lg('f3', [[0, '#a11c14'], [0.25, '#f4553c'], [0.6, '#d5301f'], [1, '#7a100c']], 1, 0)}${rg('f4', [[0, '#ff7a55'], [1, '#a51c12']], 0.4, 0.3, 0.8)}${glow('f5', '#1c0a02', 0.6)}${lg('f6', [[0, '#b8763c'], [1, '#7d4519']])}${lg('f7', [[0, '#3a1a09'], [1, '#6b3917']])}</defs>
  <rect width="390" height="131" fill="#4b2415"/>${bricks(0, 6, 48, 22, ['#a4583a', '#96492d', '#b06442', '#8b4227'])}<rect width="390" height="131" fill="url(#o4)"/>${[54, 148, 242].map(slot).join('')}
  ${plank(130, 34, '#c98a4c')}${plank(164, 33, '#bd7c40')}${plank(197, 33, '#c68648')}${plank(230, 33, '#b57439')}<rect y="122" width="390" height="10" fill="#1c0a02" opacity=".35"/>
  ${ell(190, 238, 216, 26, 'url(#f5)')}${box(98, 142, 184, 101, 16, '#b3a696')}${box(98, 138, 184, 101, 16, 'url(#f1)')}${line('M112 160C140 152 150 178 176 168M214 146C222 164 256 160 268 178M120 214C150 206 160 226 190 218', '#cbbfb0', 1.6, 'opacity=".6"')}${flour(190, 184, 80, 34, 60, '#ffffff', rnd)}
  ${ell(336, 240, 112, 22, 'url(#f5)')}${box(290, 138, 92, 106, 12, 'url(#f6)')}${box(297, 145, 78, 70, 8, 'url(#f7)')}${lump(316, 167, 40, 35)}${lump(356, 167, 40, 35)}${lump(336, 193, 40, 35)}${box(290, 212, 92, 32, 10, 'url(#f6)')}${line('M298 214H374', '#e8b27a', 1.8)}
  ${ell(49, 232, 100, 24, 'url(#f5)')}${path('M12 168V222C12 238 86 238 86 222V168Z', 'url(#f2)')}${path('M12 184C22 194 76 194 86 184V216C76 230 22 230 12 216Z', 'url(#f3)')}${ell(49, 167, 76, 38, 'url(#f2)')}${ell(49, 168, 66, 30, '#5c0d08')}${ell(49, 170, 62, 25, 'url(#f4)')}`;
const soft = (w: number, h: number, r: number, top: string, bottom: string, edge: string): Art => [w + 12, h + 14, `0 0 ${w + 12} ${h + 14}`, `<defs>${lg('g', [[0, top], [1, bottom]])}</defs>${box(5, 9, w + 2, h + 1, r, '#1c0a02', 'opacity=".22"')}${box(6, 7, w, h + 1, r, '#1c0a02', 'opacity=".3"')}${box(6, 6, w, h, r, edge)}${box(6, 5, w, h - 1, r, 'url(#g)')}${box(6 + r * 0.6, 6.5, w - r * 1.2, 1.8, 1, '#fff', 'opacity=".55"')}`];
const base = `<defs>${glow('z0', '#000', 0.6)}${rg('z1', [[0, '#ffe3a6'], [0.72, '#eba851'], [0.9, '#c9772a'], [1, '#7d3f0f']], 0.42, 0.38, 0.62)}${rg('z2', [[0, '#ffe58a'], [0.6, '#ffc84d'], [1, '#e08a25']], 0.4, 0.35, 0.75)}${rg('z3', [[0, '#fffbe2'], [0.7, '#fff0b8'], [1, '#ffd976', 0]], 0.45, 0.4, 0.5)}</defs>
  <ellipse cy="30" rx="156" ry="140" fill="url(#z0)"/><circle cy="5" r="130" fill="#6d350b"/><circle r="130" fill="url(#z1)"/>${range(16).map((i) => { const a = i * 0.41, r = 113 + (i % 3) * 5; return `<ellipse cx="${(Math.sin(a) * r).toFixed()}" cy="${(Math.cos(a) * r).toFixed()}" rx="${6 + (i % 4) * 2}" ry="${4 + (i % 3)}" fill="#8f4a14" opacity=".38"/>`; }).join('')}<circle r="104" cy="2" fill="#8d1c10"/><circle r="100" cy="3" fill="#d8391f"/><path d="${star(0, 3, 14, 98, 90)}" fill="url(#z2)" stroke="url(#z2)" stroke-width="8" stroke-linejoin="round"/>${[[-34, 34], [56, -36], [6, 38], [-80, -10], [72, 36], [-22, -80], [-8, -44]].map(([x, y]) => ell(x!, y!, 36, 30, 'url(#z3)')).join('')}`;
const start = `${wall}<rect width="390" height="844" fill="url(#w1)"/><defs>${glow('q1', '#ffb347', 0.6)}</defs><ellipse cx="195" cy="190" rx="250" ry="230" fill="url(#q1)"/>${plank(764, 40, '#c98a4c')}${plank(804, 40, '#b57439')}<rect y="752" width="390" height="12" fill="#1c0a02" opacity=".4"/>
  ${hero(icons, base, 195, 182, 1)}${put(icons.tomato!, 40, 66, 66, -20)}${put(icons.cheese!, 350, 60, 66, 14)}${put(icons.bacon!, 352, 308, 66, 20)}${put(icons.mushroom!, 40, 304, 64, -14)}`;

setTheme({
  name: 'Plastisch', page: '#3a1a0d', radius: 10,
  font: { fontFamily: 'Fred', fontStyle: 'normal' }, titleFont: { fontFamily: 'FredFett', fontStyle: 'normal' }, fonts: [['Fred', fredoka], ['FredFett', fredokaBold]],
  title: { size: 66, color: CREAM, stroke: '#9c2a14', strokeWidth: 10, shadow: '#4a1206', shadowY: 4 }, hint: '#ffe0a8', version: INK,
  text: { label: '#6b4a32', box: CREAM, can: CREAM, oven: '#ffd9a0', shovel: INK, wish: INK, slip: INK, load: '#8a5f42', alarm: '#cf1b14', open: INK, mark: '#ffffff', light: CREAM, stroke: '#4a1206', good: '#c9f283', bad: '#ffb09c', star: '#ffdc6b', money: '#ffe6b0', switchOn: INK, switchOff: '#d9b896' },
  color: { badgeLine: 0xffffff, money: 0x3b1d10, moneyLine: 0xd99a55, alarm: 0xe0261a, bar: 0xfff1d8, barLit: 0xffd257, barLine: 0xc99a68, barLineLit: 0xffffff, pointer: 0x3b1d10, pointerLit: 0xb51d12, frame: 0x3b1d10, frameLit: 0x3b1d10, trail: 0xfff3d0, splat: 0xfff3d0, mold: 0xa4d92e },
  stages: { raw: { badge: 0xf6e3c0, tint: 0xffffff, symbol: '✕', ink: INK }, half: { badge: 0xf0bd63, tint: 0xf8e6cc, symbol: '½', ink: INK }, done: { badge: 0xd98530, tint: 0xe2bb90, symbol: '✓', ink: '#ffffff' }, browned: { badge: 0x87481a, tint: 0xa87a54, symbol: '✓✓', ink: '#ffffff' }, burnt: { badge: 0x241512, tint: 0x40302a, symbol: '✕', ink: '#ff9d8a' } },
  art: {
    ...Object.fromEntries(Object.entries(icons).map(([k, svg]) => [k, [48, 48, '0 0 100 100', svg] as Art])),
    back: [390, 844, '0 0 390 844', back], start: [390, 844, '0 0 390 844', start], front: [390, 262, '0 0 390 262', front],
    head: [390, 120, '0 0 390 120', `<defs>${lg('h', [[0, '#8a4b22'], [1, '#5a2b10']])}${lg('h2', [[0, '#1c0a02', 0.55], [1, '#1c0a02', 0]])}</defs><rect y="109" width="390" height="11" fill="url(#h2)"/><rect width="390" height="110" fill="url(#h)"/>${line('M0 20C90 14 160 28 390 18M0 60C120 66 240 52 390 62M0 92C140 86 260 98 390 90', '#3f1c08', 1.5, 'opacity=".4"')}<rect y="107" width="390" height="2" fill="#d99a55" opacity=".6"/>`],
    slip: soft(374, 90, 10, '#fffaf0', '#fbe7c6', '#d9b98a'),
    'entry-open': soft(82, 42, 10, '#fbe3b8', '#f0cf98', '#cfa468'), 'entry-done': soft(82, 42, 10, '#5cc25a', '#2c8a38', '#1c6426'), 'entry-mistake': soft(82, 42, 10, '#f25a48', '#c2231b', '#8a120f'),
    wish: soft(80, 22, 8, '#fffaf0', '#fbe7c6', '#d9b98a'), dough0: dough(42, 38), dough1: dough(54, 35), dough2: dough(66, 33), dough3: pizza('raw', false),
    ...Object.fromEntries((Object.keys(DOUGH) as (keyof typeof DOUGH)[]).map((k) => [`pizza-${k}`, pizza(k)])),
    ladle: [70, 66, '0 0 70 66', `<defs>${lg('l', [[0, '#ffffff'], [0.5, '#aab4bd'], [1, '#6f7982']], 1, 0)}${rg('l2', [[0, '#ff7a55'], [1, '#a51c12']], 0.4, 0.3, 0.8)}</defs>${line('M28 42L58 8', '#6f7982', 8)}${line('M27 41L57 7', '#dfe6eb', 4)}${ell(21, 50, 38, 28, '#6f7982')}${ell(21, 48, 38, 26, 'url(#l)')}${ell(21, 47.5, 30, 18, 'url(#l2)')}${ell(16, 44, 9, 3, '#fff', 'opacity=".5"')}`],
    shovel: [60, 72, '0 0 60 72', `<defs>${rg('v', [[0, '#ffe3ae'], [0.6, '#dba05c'], [1, '#93582a']], 0.4, 0.2, 0.85)}${lg('v2', [[0, '#7d4519'], [0.4, '#dba05c'], [1, '#6b3917']], 1, 0)}</defs>${box(25, 30, 10, 26, 4, 'url(#v2)')}<g transform="translate(0 2.5)">${path('M8 7Q30 1 52 7Q55 8 55 12V25Q55 30 49 32L36 37V41H24V37L11 32Q5 30 5 25V12Q5 8 8 7Z', '#7d4519')}</g>${path('M8 7Q30 1 52 7Q55 8 55 12V25Q55 30 49 32L36 37V41H24V37L11 32Q5 30 5 25V12Q5 8 8 7Z', 'url(#v)')}${line('M18 13V27M30 11V31M42 13V27', '#93582a', 1.2, 'opacity=".5"')}`],
    place: soft(84, 82, 16, '#ffdf85', '#f2a02e', '#b5660f'),
    arrow: [34, 42, '0 0 34 42', `<defs>${lg('r', [[0, '#fff2a0'], [1, '#ffb01f']])}</defs>${path('M17 4L31 20H23V37H11V20H3Z', 'url(#r)', 'stroke="#7a3408" stroke-width="2.5" stroke-linejoin="round"')}`],
    'switch-on': soft(200, 50, 20, '#ffdf85', '#f2a02e', '#b5660f'), 'switch-off': soft(200, 50, 20, '#7d4a2c', '#5a2f18', '#38190a'),
    panel: soft(344, 208, 24, '#9c3a20', '#6d1f10', '#ffcf85'),
  },
});
void import('../spiel/main');
