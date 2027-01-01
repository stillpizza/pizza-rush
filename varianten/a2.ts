import { awning, button, DEFS, E, gear, H, hint, pizza, played, put, sign, street, TOP, wheel } from './gemeinsam';

const ground = H - 160 - Math.round(E * 0.18);
const signTop = Math.max(62, TOP + 58) + Math.round(E * 0.12);
/** Höhe der Theke im Bild des Trucks, dessen Boden bei 246 liegt. */
const BAR = 166;

const round = (path: string, color: string) => `<path d="${path}" fill="${color}"/><path d="${path}" fill="url(#ball)"/>`;
const arm = (path: string, color: string) =>
  `<path d="${path}" stroke="#000" stroke-opacity=".22" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${path}" stroke="${color}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const hand = (x: number, y: number, skin: string) => round(`M${x - 9} ${y}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0`, skin);

const SKULL = 'M46 60Q48 26 84 26Q122 28 122 72Q122 120 84 122Q56 123 50 108Q47 101 48 95Q33 96 33 87Q34 81 45 76Q44 68 46 60Z';
interface Head {
  skin: string;
  tilt: number;
  brow: string;
  /** Blick: wohin die Pupille gerückt ist. */
  look: [number, number];
  back?: string;
  hair: string;
  front?: string;
}
/** Kopf von der Seite, das Gesicht zeigt nach links. */
const head = ({ skin, tilt, brow, look, back = '', hair, front = '' }: Head) => `<g transform="rotate(${tilt} 82 116)">${back}
${round(SKULL, skin)}
<ellipse cx="61" cy="75" rx="7.5" ry="9.500" fill="#fff"/><circle cx="${61 + look[0]}" cy="${75 + look[1]}" r="5" fill="#1d1512"/><circle cx="${60 + look[0]}" cy="${73 + look[1]}" r="1.700" fill="#fff"/>
<path d="M50 60Q58 54 69 60" stroke="${brow}" stroke-width="4.500" stroke-linecap="round" fill="none"/>
<path d="M51 105Q57 112 67 107" stroke="#6d1a1c" stroke-width="4" stroke-linecap="round" fill="none"/>
${hair}<ellipse cx="95" cy="83" rx="8" ry="10.500" fill="${skin}"/><path d="M92 78Q99 79 97 88" stroke="#1c0d14" stroke-opacity=".35" stroke-width="2.500" fill="none" stroke-linecap="round"/>${front}</g>`;

interface Person {
  head: string;
  skin: string;
  trousers: string;
  top: string;
  /** Auf dem Oberteil. */
  print?: string;
  /** Der hintere Arm, hinter dem Körper. */
  behind?: string;
  arms: string;
}
const TORSO = 'M54 146Q58 124 82 124Q108 126 110 148L107 196Q82 205 57 196Z';
/** Ganze Figur von der Seite, schaut nach links. Füße bei `y`, mit `flip` schaut sie nach rechts. */
const person = (x: number, y: number, size: number, flip: boolean, p: Person) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -size : size} ${size}) translate(-82 -240)">
<ellipse cx="82" cy="240" rx="42" ry="8" opacity=".3"/>${p.behind ?? ''}
<path d="M90 190L95 232" stroke="${p.trousers}" stroke-width="21" stroke-linecap="round"/><path d="M90 190L95 232" stroke="#000" stroke-opacity=".22" stroke-width="21" stroke-linecap="round"/><path d="M73 240Q72 231 88 229H106V240Z" fill="#0f1013"/>
<path d="M75 190L72 232" stroke="${p.trousers}" stroke-width="21" stroke-linecap="round"/><path d="M48 241Q47 231 64 229H83V241Z" fill="#24262c"/>
<path d="M68 108H96V130Q82 140 68 130Z" fill="${p.skin}"/><path d="M68 118Q82 130 96 118V128Q82 138 68 128Z" opacity=".2"/>
<path d="${TORSO}" fill="${p.top}"/>${p.print ?? ''}<path d="${TORSO}" fill="url(#ball)"/>${p.head}${p.arms}</g>`;

const UP: [number, number] = [-2.5, -2.5];
const DARK = '#6b4028';
const LIGHT = '#f3cba6';
const TAN = '#c98a5c';
const PALE = '#eab78f';

const suit: Person = {
  skin: DARK, trousers: '#33485f', top: '#4a6a8f',
  print: '<path d="M54 146Q58 126 72 125L62 166Z" fill="#fff"/><path d="M58 138L64 139L63 172L57 176Z" fill="#e2321f"/>',
  head: head({
    skin: DARK, tilt: 11, brow: '#1b1412', look: UP,
    hair: '<path d="M46 62Q44 18 86 18Q130 22 125 78Q122 96 112 102Q108 84 100 70Q92 52 72 50Q54 50 46 62Z" fill="#1b1412"/>',
    front: '<circle cx="60" cy="75" r="12.500" stroke="#17181c" stroke-width="3.200" fill="#fff" fill-opacity=".12"/><path d="M72 74L94 78" stroke="#17181c" stroke-width="3.200"/>',
  }),
  // Aktentasche in der Hand.
  arms: `<rect x="62" y="200" width="46" height="31" rx="5" fill="#7a4522"/><rect x="62" y="200" width="46" height="31" rx="5" fill="url(#ball)"/><path d="M76 201V195H94V201" stroke="#4d2a12" stroke-width="4" fill="none"/>${arm('M88 144Q94 166 86 186', '#4a6a8f')}${hand(85, 192, DARK)}`,
};
const beanie: Person = {
  skin: PALE, trousers: '#3b4252', top: '#8b4fc0',
  print: '<path d="M62 128Q84 148 106 130Q104 148 84 150Q66 148 62 128" fill="#a66bdb"/>',
  head: head({
    skin: PALE, tilt: 13, brow: '#6b4226', look: UP,
    hair: '<path d="M100 62Q112 70 110 98Q122 92 122 66Z" fill="#6b4226"/><path d="M44 58Q40 10 86 10Q130 14 125 66Q84 44 44 58Z" fill="#1fa79a"/><path d="M44 58Q40 10 86 10Q130 14 125 66Q84 44 44 58Z" fill="url(#ball)"/><path d="M42 62Q82 42 127 70L126 55Q84 30 43 48Z" fill="#35c9ba"/>',
  }),
  // Hand in der Tasche.
  arms: `${arm('M86 146Q102 168 80 184', '#8b4fc0')}`,
};
const stripes: Person = {
  skin: LIGHT, trousers: '#3aa0a8', top: '#fff',
  print: '<path d="M52 152H112M53 166H111M55 180H109M56 194H108" stroke="#e2321f" stroke-width="6"/>',
  head: head({
    skin: LIGHT, tilt: 12, brow: '#a8752a', look: UP,
    back: '<path d="M78 30Q132 30 128 84Q130 128 120 150Q100 158 86 146Z" fill="#e8b23c"/>',
    hair: '<path d="M52 52Q86 34 122 58Q130 90 122 116Q108 112 106 84Q96 62 52 52Z" fill="#e8b23c"/><path d="M47 52Q48 12 88 13Q126 16 124 58Q88 38 47 52Z" fill="#3a7bd5"/><path d="M47 52Q48 12 88 13Q126 16 124 58Q88 38 47 52Z" fill="url(#ball)"/><path d="M20 52Q44 38 78 44Q66 54 20 58Z" fill="#2b5fae"/>',
  }),
  arms: `${arm('M86 146Q98 168 84 186', '#fff')}<path d="M88 152L96 157M90 166L98 168M84 180L92 184" stroke="#e2321f" stroke-width="5"/>${hand(81, 190, LIGHT)}`,
};
/** Nimmt links den Karton entgegen. */
const punk: Person = {
  skin: TAN, trousers: '#2d3a55', top: '#24262c',
  behind: arm('M78 146Q46 138 12 110', '#17181c'),
  print: '<path d="M62 126L74 150L64 160L55 142Z" fill="#3b3e47"/><g fill="#dfe4e8"><circle cx="62" cy="168" r="2.800"/><circle cx="62" cy="180" r="2.800"/><circle cx="78" cy="192" r="2.800"/><circle cx="92" cy="192" r="2.800"/></g>',
  head: head({
    skin: TAN, tilt: 14, brow: '#5b2140', look: UP,
    back: '<path d="M56 36Q48 2 64 4Q66 -12 82 -4Q96 -14 106 2Q122 0 122 20Q136 28 128 48Q136 64 120 76Q112 44 84 34Q68 30 56 36Z" fill="#ff2f7d"/><path d="M66 28Q62 8 72 4M84 28Q84 6 94 2M102 36Q106 16 116 14" stroke="#ff9cc2" stroke-width="4" stroke-linecap="round" fill="none"/>',
    hair: '<path d="M50 52Q56 30 84 28Q118 32 120 74Q116 96 110 98Q108 70 92 56Q74 46 50 52Z" fill="#3a2733" opacity=".7"/>',
    front: '<circle cx="95" cy="94" r="3" fill="#ffd84a"/><circle cx="99" cy="76" r="2.400" fill="#ffd84a"/>',
  }),
  arms: `${arm('M88 148Q58 154 22 110', '#24262c')}${hand(16, 104, TAN)}`,
};

const COOK = '#d59a6b';
/** Der Pizzabäcker lehnt sich aus dem Fenster und schaut zum Kunden hinunter. */
const place = `translate(168 145) scale(.53) translate(-82 -122)`;
const cook = `<g transform="${place}">
${round('M36 260Q34 150 60 134Q84 122 112 134Q138 148 138 260Z', '#2f323b')}
<path d="M44 260Q42 176 56 158Q78 172 96 160Q112 190 112 260Z" fill="#ffc81e"/><path d="M96 162L104 132" stroke="#ffc81e" stroke-width="8"/>
<path d="M66 106H98V130Q82 142 66 130Z" fill="${COOK}"/><path d="M56 128Q82 142 108 126Q110 142 84 150Q60 150 56 128" fill="#e2321f"/>
${head({
  skin: COOK, tilt: -10, brow: '#2b1a12', look: [-2.5, 2.5],
  back: '<path d="M118 62L146 54L138 68L150 82L118 76Z" fill="#c4161c"/>',
  hair: '<path d="M104 68Q112 86 108 100Q122 92 122 66Z" fill="#2b1a12"/><path d="M45 58Q42 12 86 12Q130 16 125 70Q86 42 45 58Z" fill="#c4161c"/><path d="M45 58Q42 12 86 12Q130 16 125 70Q86 42 45 58Z" fill="url(#ball)"/><path d="M43 62Q84 42 127 74L127 58Q84 28 44 48Z" fill="#ff4a3c"/><g fill="#fff"><circle cx="66" cy="32" r="3.500"/><circle cx="90" cy="26" r="3.500"/><circle cx="110" cy="38" r="3.500"/></g>',
  front: '<path d="M46 97Q36 98 34 108Q44 112 54 106Q68 108 76 96Q62 90 46 97Z" fill="#2b1a12"/>',
})}</g>`;
const cookArm = `<g transform="${place}">${arm('M84 158Q52 184 18 166', '#2f323b')}${hand(9, 163, COOK)}</g>`;

const carton = `<g transform="translate(103 168) rotate(3)"><path d="M-27 6H27V17H-27Z" opacity=".25"/>
<path d="M-20 -9H24L28 0H-28Z" fill="#fffaf0"/><path d="M-28 0H28V12H-28Z" fill="#e0cfae"/><path d="M-28 0H28V2.500H-28Z" fill="#fff"/><path d="M-28 0H28V12H-28Z" fill="url(#side)" opacity=".6"/>
<ellipse cx="1" cy="-4.500" rx="11" ry="3" fill="#e2321f"/><path d="M-4 -5L7 -5L1 -2.500Z" fill="#ffd84a"/><path d="M-10 7H10" stroke="#e2321f" stroke-width="2.500" stroke-linecap="round"/></g>`;

const oven = `<g transform="translate(224 ${BAR})"><path d="M-38 0V-46Q-38 -84 0 -84T38 -46V0Z" fill="#9a4427"/><path d="M-38 0V-46Q-38 -84 0 -84T38 -46V0Z" fill="url(#ball)"/>
<path d="M-31 0V-40Q-31 -66 0 -66T31 -40V0Z" fill="#c9764a"/><path d="M-27 0V-38Q-27 -60 0 -60T27 -38V0Z" fill="#1b0f0b"/>
<path d="M-27 -14H27V0H-27Z" fill="#ff7a1f" opacity=".35"/><path d="M-25 -12Q-27 -30 -16 -38Q-15 -28 -9 -30Q-10 -46 1 -53Q1 -40 8 -36Q13 -40 13 -45Q24 -34 25 -12Z" fill="url(#fire)"/></g>`;

street(ground - 521);
sign(signTop, ground - 224 - signTop - 108);
const frame = `left:4px;top:${ground - 246}px`;
const svg = (body: string) => `<svg width="384" height="262" viewBox="0 0 384 262" style="overflow:visible;display:block">${body}</svg>`;
put(
  svg(`${DEFS}<ellipse cx="192" cy="247" rx="188" ry="11" opacity=".4"/>
<rect x="222" y="8" width="34" height="20" rx="4" fill="url(#steel)"/><rect x="216" y="3" width="46" height="8" rx="4" fill="url(#steel)"/>
${['body', 'side'].map((fill) => `<path d="M8 44Q8 22 30 22H274Q296 22 298 42V226H8Z" fill="url(#${fill})"/><path d="M296 78H330Q344 78 350 92L362 138Q378 142 378 158V226H296Z" fill="url(#${fill})"/>`).join('')}
<path d="M306 90H328Q337 90 340 98L350 138H306Z" fill="url(#glass)"/><path d="M312 134L326 93M320 134L332 100" stroke="#fff" stroke-width="4" opacity=".55"/>
<path d="M302 86V214H356" stroke="#0b0c0f" stroke-width="1.500" fill="none"/><rect x="308" y="152" width="16" height="4.500" rx="2" fill="url(#steel)"/>
<rect x="8" y="184" width="370" height="14" fill="url(#taxi)"/><rect x="8" y="184" width="370" height="14" fill="url(#roll)"/>
<path d="M24 30H276" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
<rect x="88" y="58" width="180" height="${BAR - 56}" rx="6" fill="#08090b"/><rect x="93" y="62" width="170" height="${BAR - 62}" fill="url(#warm)"/>
<path d="M94 108H134" stroke="#7a4a22" stroke-width="4"/><rect x="99" y="92" width="9" height="14" rx="3" fill="#e2321f"/><rect x="111" y="90" width="9" height="16" rx="3" fill="#3d9a4c"/>
${oven}`),
  frame,
);
// Die Pizza im Ofen, vor den Flammen.
const inside = put('', frame);
void pizza({ width: 47, squash: 0.36, edge: 4 }).then((canvas) => {
  canvas.style.left = `${224 - 23.5 - 12}px`;
  canvas.style.top = `${BAR - 21 - 12}px`;
  inside.append(canvas);
});
const size = 0.52;
put(
  svg(`<clipPath id="luke"><rect x="93" y="62" width="170" height="${BAR - 62}"/></clipPath><g clip-path="url(#luke)">${cook}</g>
<rect x="78" y="${BAR - 2}" width="200" height="10" rx="4" fill="url(#steel)"/><path d="M82 ${BAR + 8}H274V${BAR + 14}H82Z" opacity=".35"/>
${awning(84, 42, 188, 28, 9)}
<rect x="102" y="216" width="176" height="11" fill="#08090b"/>${wheel(72, 220, 26)}${wheel(314, 220, 26)}
<rect x="364" y="156" width="14" height="14" rx="5" fill="#fff6c8"/><rect x="354" y="208" width="30" height="12" rx="5" fill="url(#steel)"/><rect x="0" y="208" width="30" height="12" rx="5" fill="url(#steel)"/><rect x="8" y="160" width="7" height="13" rx="2" fill="#ff3b30"/>
${person(361, 255, size, false, stripes)}${person(315, 259, size, false, beanie)}${person(267, 256, size, false, suit)}
${cookArm}${person(45, 259, 0.56, true, punk).replace(punk.arms, `</g>${carton}<g transform="translate(45 259) scale(-.56 .56) translate(-82 -240)">${punk.arms}`)}`),
  frame,
);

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
