// Zeichnet die vierte Figur nach der Beschreibung des PO. Aufruf: node varianten/figur-d.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const read = (name) => readFileSync(`src/images/${name}.svg`, 'utf8');
const two = (d, fill) => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#ball)"/>`;
const SKIN = '#c98d62';
const PINK = '#ff2f7d';
const DARK = '#d01a5e';
const SHIRT = '#2a2c34';
const INK = '#1f3d4d';
const GOLD = '#ffd84a';
const HEAD = 'M38 70Q38 26 80 26T122 70Q122 122 80 124Q38 122 38 70';

const head = `<g transform="translate(144 133) scale(0.47) translate(-80 -124)">
<path d="M76 14Q134 10 137 62Q141 98 136 119Q118 127 100 119L96 60Z" fill="${DARK}"/>
${two('M22 250Q16 142 62 130H98Q144 142 138 250Z', SHIRT)}
<path d="M66 110H94V132Q80 146 66 132Z" fill="${SKIN}"/><path d="M66 120Q80 132 94 120V128Q80 138 66 128Z" opacity=".2"/>
${two('M50 250V162Q80 174 110 162V250Z', '#ffc81e')}
<path d="M53 165L60 130M107 165L100 130" stroke="#ffc81e" stroke-width="7"/>
<ellipse cx="37" cy="82" rx="8.500" ry="11" fill="${SKIN}"/><path d="M34 77Q39 80 37 88" stroke="#1c0d14" stroke-opacity=".3" stroke-width="2.400" fill="none" stroke-linecap="round"/>
${two(HEAD, SKIN)}
<path d="M39 76Q34 42 62 24L72 42Q50 50 46 75Q42 79 39 76Z" fill="#3b211b" opacity=".82"/>
<path d="M43 58L55 50M42 66L51 60" stroke="${SKIN}" stroke-width="2.600" stroke-linecap="round"/>
${two('M52 41Q56 7 90 8Q134 10 136 62Q139 96 134 117Q123 124 109 118Q117 94 113 72Q107 56 90 50Q68 50 52 41Z', PINK)}
<path d="M66 34Q86 16 110 26M84 41Q116 38 124 72M123 82Q126 100 122 113" stroke="#ff9cc2" stroke-width="3.600" stroke-linecap="round" fill="none"/>
<path d="M62 41Q92 38 108 56" stroke="${DARK}" stroke-width="2.600" stroke-linecap="round" fill="none"/>
<path d="M53 66Q62 59 72 64M88 64Q97 59 106 65" stroke="#3b211b" stroke-width="4.400" stroke-linecap="round" fill="none"/>
<ellipse cx="63" cy="80" rx="7.500" ry="9" fill="#fff"/><ellipse cx="97" cy="80" rx="7.500" ry="9" fill="#fff"/>
<path d="M54 76Q62 67 71 74M89 74Q98 67 106 76" stroke="#1d1512" stroke-width="3" stroke-linecap="round" fill="none"/>
<circle cx="64" cy="80" r="5.200" fill="#3a2114"/><circle cx="98" cy="80" r="5.200" fill="#3a2114"/><circle cx="66" cy="77.500" r="1.900" fill="#fff"/><circle cx="100" cy="77.500" r="1.900" fill="#fff"/>
<path d="M76 91Q80 97 86 92" stroke="#1c0d14" stroke-opacity=".45" stroke-width="3.200" stroke-linecap="round" fill="none"/>
<path d="M75 90.500a3.400 3.400 0 1 0 3.600 4.800" stroke="${GOLD}" stroke-width="2.600" stroke-linecap="round" fill="none"/>
<path d="M63 103Q80 108 98 101Q95 118 80 118T63 103Z" fill="#7d1f2b"/><path d="M66 104.500Q80 108.500 95 103L93 108Q80 112 68 109Z" fill="#fff"/>
<path d="M32 92a5.500 5.500 0 1 0 7 1" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
<path d="M28.500 76a4 4 0 1 0 1 7" stroke="${GOLD}" stroke-width="2.600" stroke-linecap="round" fill="none"/>
<circle cx="35" cy="72" r="2.600" fill="${GOLD}"/>
</g>`;

/** Der tätowierte Arm winkt. Nullpunkt ist der Ellbogen, der Arm zeigt nach oben. */
const finger = (x, angle, length) =>
  `<path d="M${x} -42l${Math.sin(angle) * length} ${-Math.cos(angle) * length}" stroke="${SKIN}" stroke-width="3.400" stroke-linecap="round"/>`;
const wave = `<path d="M120 148Q112 152 110 162" stroke="${SKIN}" stroke-width="11" stroke-linecap="round" fill="none"/>
<g transform="translate(110.500 163) rotate(-9)">
${finger(-3.600, -0.45, 5)}${finger(-1.200, -0.12, 7)}${finger(1.400, 0.15, 6.800)}${finger(3.800, 0.45, 5)}
<path d="M4 -38L8.500 -41.500" stroke="${SKIN}" stroke-width="3.400" stroke-linecap="round"/>
<path d="M-5.800 0L-4.400 -36Q-5.800 -44 0 -44.500T4.600 -36L5.800 0Z" fill="${SKIN}"/>
<g fill="none" stroke="${INK}" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round">
<path d="M-4.300 -33.500Q0 -32 4.500 -33.500M-4.400 -31.700Q0 -30.200 4.600 -31.700"/>
<path d="M-4 -19Q-1 -18 2 -20.500M-2 -18.700l-1.400 -2.300M.3 -19.300l.8 2"/>
<path d="M-5.300 -3.800l2.600 -2.400l2.700 2.400l2.700 -2.400l2.700 2.400"/></g>
<circle cx=".2" cy="-25.500" r="3.500" fill="#e2321f"/><path d="M-1.600 -25.600Q.2 -28 1.800 -25.700T-.2 -24.200" stroke="#7d1412" stroke-width=".9" fill="none" stroke-linecap="round"/>
<path d="M-3.200 -23.300Q-5 -22.500 -4.700 -20.900Q-3 -21 -2.300 -22.400ZM3.400 -23.300Q5 -22.500 4.800 -20.900Q3.200 -21 2.400 -22.400Z" fill="#2f7d4a"/>
<path d="M-3.800 -14.500Q0 -17 3.800 -14.500L.3 -7.300Z" fill="#ffc81e" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><circle cx="-1" cy="-13" r="1" fill="#e2321f"/><circle cx="1.400" cy="-12" r="1" fill="#e2321f"/>
<path d="M-5.800 0L-4.400 -36Q-5.800 -44 0 -44.500T4.600 -36L5.800 0Z" fill="url(#ball)" opacity=".55"/>
</g>`;
const other = `<path d="M168 148Q177 158 171 157" stroke="#000" stroke-opacity=".14" stroke-width="9.500" stroke-linecap="round" fill="none"/><path d="M168 148Q177 158 171 157" stroke="${SKIN}" stroke-width="8.500" stroke-linecap="round" fill="none"/>`;
const hand = `<circle cx="171" cy="155" r="5" fill="${SKIN}"/><circle cx="171" cy="155" r="5" fill="url(#ball)"/>`;

const big = read('start-front');
const from = big.indexOf('<g transform="translate(144 133) scale(0.47) translate(-80 -124)">');
const cartonAt = big.indexOf('<g transform="translate(144 152)">', from);
const handsAt = big.indexOf('<circle cx="117" cy="155" r="5"', cartonAt);
const end = big.indexOf('</g><rect x="78" y="164"', handsAt);
if ([from, cartonAt, handsAt, end].some((at) => at < 0)) throw new Error('Stelle nicht gefunden');
const front = big.slice(0, from) + head + wave + other + big.slice(cartonAt, handsAt) + hand + big.slice(end);

// Der Gast mit dem pinken Irokesen steht links vorn. In d2 steht dort jemand anderes.
const hair = front.indexOf('#ff2f7d', front.indexOf('id="q0"'));
const scaled = front.lastIndexOf('<g transform="scale(', hair);
const inner = front.indexOf('>', scaled) + 1;
const stop = front.indexOf('</g></g>', front.indexOf('#6d1a1c', inner));
const own = front.slice(inner, stop);
const ids = own.match(/id="(q\d)"/)[1];
const mouth = own.slice(own.lastIndexOf('<g fill="none" stroke-linecap="round">'));
const guest = read('customer-5').trim().replace(/^<svg[^>]*>|<\/svg>$/g, '').replaceAll('"q"', `"${ids}"`).replaceAll('#q)', `#${ids})`);
const swapped = front.slice(0, inner) + guest + mouth + front.slice(stop);

const small = read('truck');
const smallFrom = small.indexOf('<g transform="translate(92 104)">');
const smallEnd = small.indexOf('</g>', smallFrom) + 4;
const tiny = small.slice(0, smallFrom) +
  `<g transform="translate(92 104)"><path d="M0 -9Q19 -9 19 10V29H4Z" fill="${DARK}"/><path d="M-22 46Q-22 26 0 26T22 46Z" fill="${SHIRT}"/><path d="M-9 30H9V46H-9Z" fill="#ffc81e"/><path d="M-18 44Q-28 40 -27 20" stroke="${SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-30 34h6M-30.500 29h6" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="13" r="14" fill="${SKIN}"/><path d="M-14 10Q-14 -2 -5 -5L-3 1Q-10 3 -11 11Z" fill="#3b211b"/><path d="M-11 0Q-8 -11 3 -10Q19 -9 19 10V28Q14 30 10 27Q13 8 5 4Q-4 4 -11 0" fill="${PINK}"/><circle cx="-5" cy="13" r="2" fill="#17181c"/><circle cx="5" cy="13" r="2" fill="#17181c"/><path d="M-5 19Q0 23 5 19" stroke="#6d1a1c" stroke-width="2" fill="none" stroke-linecap="round"/></g>` +
  small.slice(smallEnd);
const near = (svg) => svg.replace('width="393" height="659" viewBox="0 0 393 659"', 'width="340" height="220" viewBox="90 318 177 114"');
for (const [key, svg] of [['d', front], ['d2', swapped]]) {
  writeFileSync(`varianten/bilder/start-front-${key}.svg`, svg);
  writeFileSync(`varianten/bilder/truck-${key}.svg`, tiny);
}
writeFileSync('varianten/bilder/nah-d.svg', near(front));
