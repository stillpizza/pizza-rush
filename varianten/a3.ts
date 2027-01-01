import { awning, baker, button, DEFS, E, gear, H, hint, played, put, sign, src, street, TOP, wheel } from './gemeinsam';

const ground = H - 160 - Math.round(E * 0.18);
const signTop = Math.max(62, TOP + 58) + Math.round(E * 0.12);
const BAR = 166;
/** Mitte des Ofens, der Schornstein sitzt genau darüber. */
const OVEN = 222;

const COLORS = {
  Türkis: ['#8fe3dc', '#3db5af', '#1f918d', '#0e5a5b'],
  Rot: ['#ff9a86', '#e2463a', '#c12a20', '#7d1410'],
  Creme: ['#ffffff', '#fbf1d9', '#ecdcb6', '#bfa878'],
} as const;
type Color = keyof typeof COLORS;
const names = Object.keys(COLORS) as Color[];
const stops = (color: Color) =>
  COLORS[color].map((c, i) => `<stop offset="${[0, 0.06, 0.35, 1][i]}" stop-color="${c}"/>`).join('');

/** Die Pizzen im Ofen sind nur angedeutet: klein, im Schatten, vom Feuer beschienen. */
const baking = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})" opacity=".62"><ellipse cy="2" rx="12" ry="4" fill="#4a210c"/><ellipse rx="12" ry="4" fill="#b8702c"/><ellipse rx="9.500" ry="2.900" fill="#a83a17"/><path d="M-6 -.5h3M-1 1h4M3 -1h3" stroke="#e9a63c" stroke-width="1.800" stroke-linecap="round"/></g>`;
const oven = `<g transform="translate(${OVEN} ${BAR})"><path d="M-37 0V-46Q-37 -84 0 -84T37 -46V0Z" fill="#9a4427"/><path d="M-37 0V-46Q-37 -84 0 -84T37 -46V0Z" fill="url(#ball)"/>
<path d="M-32 0V-34Q-32 -58 0 -58T32 -34V0Z" fill="#c9764a"/><path d="M-28 0V-32Q-28 -52 0 -52T28 -32V0Z" fill="#1b0f0b"/>
<path d="M-20 -13Q-22 -26 -12 -31Q-11 -23 -6 -25Q-7 -37 2 -43Q2 -32 8 -29Q12 -32 12 -36Q21 -27 21 -13Z" fill="url(#fire)"/>
<path d="M-28 -13H28V0H-28Z" fill="#3a1a0d"/><path d="M-28 -13H28V0H-28Z" fill="#ff7a1f" opacity=".22"/>${baking(-12.5, -7)}${baking(13, -7)}</g>`;

/** Der Koch hält den Karton noch in beiden Händen. */
const sleeve = (path: string) =>
  `<path d="${path}" stroke="#000" stroke-opacity=".25" stroke-width="10" stroke-linecap="round" fill="none"/><path d="${path}" stroke="#2f323b" stroke-width="8.500" stroke-linecap="round" fill="none"/>`;
const grip = (x: number) =>
  `<circle cx="${x}" cy="155" r="5" fill="#d59a6b"/><circle cx="${x}" cy="155" r="5" fill="url(#ball)"/>`;
const carton = `<g transform="translate(144 152)"><path d="M-22 -8H22L27 1H-27Z" fill="#fffaf0"/><ellipse cy="-3.500" rx="11" ry="3" fill="#e2321f"/><path d="M-5 -4H6L0 -1.500Z" fill="#ffd84a"/>
<path d="M-27 1H27V12H-27Z" fill="#e0cfae"/><path d="M-27 1H27V3.500H-27Z" fill="#fff"/><path d="M-10 7.500H10" stroke="#e2321f" stroke-width="2.500" stroke-linecap="round"/></g>`;

street(ground - 521);
sign(signTop, ground - 224 - signTop - 108);
const box = put(
  `<svg width="384" height="262" viewBox="0 0 384 262" style="overflow:visible;display:block">${DEFS}<defs><linearGradient id="lack" x2="0" y2="1"></linearGradient><clipPath id="luke"><rect x="93" y="62" width="170" height="${BAR - 62}"/></clipPath></defs>
<ellipse cx="192" cy="247" rx="188" ry="11" opacity=".4"/>
<rect x="${OVEN - 15}" y="6" width="30" height="20" fill="url(#steel)"/><rect x="${OVEN - 21}" y="0" width="42" height="8" rx="4" fill="url(#steel)"/>
${['lack', 'side'].map((fill) => `<path d="M8 44Q8 22 30 22H274Q296 22 298 42V226H8Z" fill="url(#${fill})"/><path d="M296 78H330Q344 78 350 92L362 138Q378 142 378 158V226H296Z" fill="url(#${fill})"/>`).join('')}
<path d="M306 90H328Q337 90 340 98L350 138H306Z" fill="url(#glass)"/><path d="M312 134L326 93M320 134L332 100" stroke="#fff" stroke-width="4" opacity=".55"/>
<path d="M302 86V214H356" stroke="#000" stroke-opacity=".3" stroke-width="1.500" fill="none"/><rect x="308" y="152" width="16" height="4.500" rx="2" fill="url(#steel)"/>
<rect x="8" y="184" width="370" height="14" fill="url(#taxi)"/><rect x="8" y="184" width="370" height="14" fill="url(#roll)"/>
<path d="M24 30H276" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<rect x="88" y="58" width="180" height="${BAR - 56}" rx="6" fill="#17181c"/><rect x="93" y="62" width="170" height="${BAR - 62}" fill="url(#warm)"/>
<path d="M94 108H122" stroke="#7a4a22" stroke-width="4"/><rect x="97" y="92" width="9" height="14" rx="3" fill="#e2321f"/><rect x="109" y="90" width="9" height="16" rx="3" fill="#3d9a4c"/>
${oven}<g clip-path="url(#luke)">${baker(144, 133, 0.47)}${sleeve('M118 148Q112 160 118 157')}${sleeve('M170 148Q176 160 170 157')}${carton}${grip(117)}${grip(171)}</g>
<rect x="78" y="${BAR - 2}" width="200" height="10" rx="4" fill="url(#steel)"/><path d="M82 ${BAR + 8}H274V${BAR + 14}H82Z" opacity=".3"/>
${awning(84, 42, 188, 28, 9)}
<rect x="102" y="216" width="176" height="11" fill="#08090b"/>${wheel(72, 220, 26)}${wheel(314, 220, 26)}
<rect x="364" y="156" width="14" height="14" rx="5" fill="#fff6c8"/><rect x="354" y="208" width="30" height="12" rx="5" fill="url(#steel)"/><rect x="0" y="208" width="30" height="12" rx="5" fill="url(#steel)"/><rect x="8" y="160" width="7" height="13" rx="2" fill="#ff3b30"/></svg>`,
  `left:4px;top:${ground - 246}px`,
);

/** Kunden aus dem Spiel, dazu Augenbrauen und ein Lächeln. */
const guest = (n: number, x: number, feet: number, size: number, brow: string, smile: string) =>
  put(
    `<div style="position:relative;width:${128 * size}px;height:${216 * size}px"><img src="${src(`customer-${n}`)}" width="${128 * size}" style="position:absolute"><svg width="${128 * size}" height="${216 * size}" viewBox="0 -20 160 270" style="position:absolute" fill="none" stroke-linecap="round"><path d="M53 63Q63 57 72 62M88 62Q97 57 107 63" stroke="${brow}" stroke-width="4"/>${smile}</svg></div>`,
    `left:${x - 67 * size}px;top:${feet - 208 * size}px`,
  );
const line = (d: string) => `<path d="${d}" stroke="#6d1a1c" stroke-width="4.200"/>`;
const grin = '<path d="M64 100Q80 104 96 100Q92 115 80 115T64 100Z" fill="#6d1a1c"/><path d="M68 102Q80 105 92 102L90 106Q80 108 70 106Z" fill="#fff"/>';
guest(1, 364, ground + 7, 0.53, '#a8752a', line('M65 101Q80 114 95 101'));
guest(2, 272, ground + 8, 0.53, '#1b1412', line('M68 104Q82 111 94 101'));
guest(4, 318, ground + 13, 0.54, '#6b4226', grin);
guest(0, 48, ground + 11, 0.56, '#5b2140', line('M66 102Q82 113 95 99'));

// Nur in der Vorschau: die Farbe des Trucks wechseln.
const wanted = new URLSearchParams(location.search).get('farbe') as Color | null;
let color: Color = wanted && names.includes(wanted) ? wanted : names[0]!;
const tools = document.querySelector<HTMLElement>('.tools')!;
const [, mode] = tools.querySelectorAll('a');
const start = new URLSearchParams(mode!.search);
const pick = document.createElement('a');
tools.append(pick);
const paint = () => {
  box.querySelector('#lack')!.innerHTML = stops(color);
  pick.textContent = `${color} ⇄`;
  start.set('farbe', color);
  mode!.search = `${start}`;
};
pick.addEventListener('click', (event) => {
  event.stopPropagation();
  color = names[(names.indexOf(color) + 1) % names.length]!;
  paint();
});
paint();

hint(H - 92);
const main = H - 106 - Math.round(E * 0.1);
if (played) {
  button('continue', 'green', 196.5, main, 262);
  button('new', 'light', 125.5, main + 58, 120);
  button('endless', 'light', 262, main + 58, 131);
} else {
  button('new', 'green', 196.5, main, 262);
  button('endless', 'light', 196.5, main + 58, 262);
}
gear();
