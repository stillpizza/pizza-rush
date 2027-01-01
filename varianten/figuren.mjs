// Zeichnet die drei Figuren in die Bilder des Spiels. Aufruf: node varianten/figuren.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const read = (name) => readFileSync(`src/images/${name}.svg`, 'utf8');
const two = (d, fill) => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#ball)"/>`;
const HEAD = 'M38 70Q38 26 80 26T122 70Q122 122 80 124Q38 122 38 70';
const eyes = `<ellipse cx="63" cy="80" rx="7.500" ry="9" fill="#fff"/><ellipse cx="97" cy="80" rx="7.500" ry="9" fill="#fff"/><circle cx="64" cy="79" r="5.200" fill="#1d1512"/><circle cx="98" cy="79" r="5.200" fill="#1d1512"/><circle cx="66" cy="76.500" r="1.900" fill="#fff"/><circle cx="100" cy="76.500" r="1.900" fill="#fff"/>`;
const nose = `<path d="M77 90Q80 96 85 92" stroke="#1c0d14" stroke-opacity=".45" stroke-width="3.200" stroke-linecap="round" fill="none"/>`;
const brows = (color, width = 4.2) =>
  `<path d="M53 65Q63 59 72 64M88 64Q97 59 107 65" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
const laugh = `<path d="M62 101Q80 106 98 101Q96 118 80 118T62 101Z" fill="#6d1a1c"/><path d="M65 102.500Q80 107 95 102.500L94 107Q80 111 66 107Z" fill="#fff"/>`;
const smile = `<path d="M65 103Q80 115 95 103" stroke="#6d1a1c" stroke-width="4.200" stroke-linecap="round" fill="none"/>`;
const body = (shirt, skin) =>
  two('M14 250Q12 136 62 128H98Q148 136 146 250Z', shirt) +
  `<path d="M66 110H94V130Q80 142 66 130Z" fill="${skin}"/><path d="M66 120Q80 132 94 120V128Q80 138 66 128Z" opacity=".2"/>` +
  two('M50 250V160Q80 172 110 160V250Z', '#ffc81e') +
  `<path d="M53 163L60 128M107 163L100 128" stroke="#ffc81e" stroke-width="7"/>`;
const ears = (skin) => `<ellipse cx="37" cy="82" rx="8" ry="10" fill="${skin}"/><ellipse cx="123" cy="82" rx="8" ry="10" fill="${skin}"/>`;
const blobs = (list, fill) => `<g fill="${fill}">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

const A = { skin: '#7a482c', shirt: '#e8622a' };
const B = { skin: '#d9a47a', shirt: '#3f6690' };
const C = { skin: '#8d5836', shirt: '#7a55c7', light: '#f0cba6' };

const figures = {
  // Große Locken, gelbes Haarband, goldene Creolen, lacht
  a: {
    ...A,
    back: blobs([[80, 22, 32], [48, 30, 27], [112, 30, 27], [30, 54, 24], [130, 54, 24], [26, 80, 21], [134, 80, 21], [36, 101, 16], [124, 101, 16]], '#2a1a14') +
      blobs([[62, 8, 7], [94, 6, 7], [28, 44, 6], [132, 46, 6], [20, 76, 5], [140, 78, 5], [44, 20, 6], [116, 22, 6]], '#4a3025'),
    front: two('M37 62Q40 24 80 24T123 62Q102 44 80 44T37 62', '#2a1a14') +
      two('M35 62Q80 28 125 62V49Q80 14 35 49Z', '#ffc81e') +
      blobs([[58, 41, 2.6], [80, 36, 2.6], [102, 41, 2.6]], '#e2321f') +
      brows('#1d110c') + eyes + nose + laugh +
      `<path d="M35 92a8 8 0 1 0 .1 0M125 92a8 8 0 1 0 .1 0" stroke="#ffd84a" stroke-width="3.400" fill="none"/>`,
  },
  // Älter, silbernes Haar mit kurzer Seite, rote Brille, Hörgerät, Tattoo
  b: {
    ...B,
    back: '',
    front: `<path d="M37 76Q34 40 54 32L60 46Q44 54 42 76Z" fill="#8d959d"/><path d="M123 76Q127 40 106 32L100 46Q116 54 118 76Z" fill="#8d959d"/>` +
      two('M43 50Q30 12 70 6Q112 -4 126 26Q134 48 119 62Q116 46 98 44Q66 50 43 50', '#dfe4e8') +
      `<path d="M52 40Q62 18 92 14M66 43Q80 26 108 26M88 42Q102 34 118 42" stroke="#a9b2ba" stroke-width="3" stroke-linecap="round" fill="none"/>` +
      brows('#8d959d', 4.6) + eyes +
      `<path d="M49 71H75Q76 92 62 92T49 71ZM85 71H111Q112 92 98 92T85 71ZM75 75Q80 72 85 75M49 74L40 76M111 74L120 76" stroke="#c4161c" stroke-width="3.800" stroke-linejoin="round" fill="none"/>` +
      `<path d="M77 94Q80 99 85 95" stroke="#1c0d14" stroke-opacity=".45" stroke-width="3.200" stroke-linecap="round" fill="none"/>` +
      `<path d="M55 99Q52 104 55 109M105 99Q108 104 105 109M43 84L38 82M43 88L39 89M117 84L122 82" stroke="#1c0d14" stroke-opacity=".28" stroke-width="2.400" stroke-linecap="round" fill="none"/>` +
      smile +
      `<path d="M125 72Q134 74 131 88Q129 93 125 91Q127 82 122 76Z" fill="#7a55c7"/><path d="M125 91Q120 91 119 85" stroke="#7a55c7" stroke-width="2.400" fill="none"/>`,
    tattoo: true,
  },
  // Vitiligo, kurze Locken mit violetten Spitzen, Nasenring
  c: {
    ...C,
    back: '',
    patches: `<path d="M84 64Q98 54 112 64Q120 78 110 90Q98 96 88 88Q80 76 84 64Z" fill="${C.light}"/><path d="M58 100Q70 94 84 98Q98 102 96 113Q84 124 68 119Q54 112 58 100Z" fill="${C.light}"/><path d="M42 74Q48 72 49 82Q48 92 42 90Q39 82 42 74Z" fill="${C.light}"/>`,
    front: `<path d="M38 74Q35 46 52 36L58 46Q46 54 43 74ZM122 74Q125 46 108 36L102 46Q114 54 117 74Z" fill="#33221c" opacity=".85"/>` +
      blobs([[56, 38, 13], [72, 40, 13], [90, 40, 13], [105, 38, 12], [50, 24, 13], [110, 23, 13]], '#33221c') +
      blobs([[62, 20, 15], [80, 24, 16], [98, 19, 15], [72, 8, 12], [90, 7, 12]], '#6a3fc0') +
      blobs([[58, 14, 5], [76, 4, 5], [95, 9, 5], [80, 20, 5], [104, 20, 4]], '#a884f0') +
      brows('#2a1a14') + eyes + nose + smile +
      `<path d="M76.500 90a3 3 0 1 0 2 4.500" stroke="#ffd84a" stroke-width="2.200" stroke-linecap="round" fill="none"/><circle cx="36" cy="93" r="3" fill="#ffd84a"/><circle cx="36" cy="86" r="2.400" fill="#ffd84a"/>`,
    hand: `<path d="M168 151Q173 150 175.500 154Q174 158 170 157Z" fill="${C.light}"/>`,
  },
};

const big = read('start-front');
const from = big.indexOf('<g transform="translate(144 133) scale(0.47) translate(-80 -124)">');
const armsAt = big.indexOf('<path d="M118 148Q112 160 118 157"', from);
const cartonAt = big.indexOf('<g transform="translate(144 152)">', armsAt);
const handsAt = big.indexOf('<circle cx="117" cy="155" r="5"', cartonAt);
const end = big.indexOf('</g><rect x="78" y="164"', handsAt);
if ([from, armsAt, cartonAt, handsAt, end].some((at) => at < 0)) throw new Error('Stelle nicht gefunden');

const ARMS = ['M118 148Q112 160 118 157', 'M170 148Q176 160 170 157'];
const line = (d, color, width, opacity = 1) =>
  `<path d="${d}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;

const small = read('truck');
const smallFrom = small.indexOf('<g transform="translate(92 104)">');
const smallEnd = small.indexOf('</g>', smallFrom) + 4;
const SMALL = {
  a: blobs([[0, -4, 13], [-13, 2, 11], [13, 2, 11], [-16, 13, 8], [16, 13, 8]], '#2a1a14'),
  b: '',
  c: '',
};
const SMALL_HAIR = {
  a: `<path d="M-15 8Q0 -6 15 8V3Q0 -12 -15 3Z" fill="#ffc81e"/>`,
  b: `<path d="M-13 9Q-20 -9 -2 -9Q17 -11 15 9Q10 2 -13 9" fill="#dfe4e8"/><path d="M-10 9h9v7h-9zM1 9h9v7h-9z" stroke="#c4161c" stroke-width="2" fill="none"/>`,
  c: blobs([[-9, 3, 6], [9, 3, 6]], '#33221c') + blobs([[-5, -4, 7], [5, -4, 7], [0, 0, 6]], '#6a3fc0'),
};

for (const [key, f] of Object.entries(figures)) {
  const head = `<g transform="translate(144 133) scale(0.47) translate(-80 -124)">${f.back}${body(f.shirt, f.skin)}${ears(f.skin)}<path d="${HEAD}" fill="${f.skin}"/>${f.patches ?? ''}<path d="${HEAD}" fill="url(#ball)"/>${f.front}</g>`;
  const arms = ARMS.map((d) => line(d, '#000', 10, 0.25) + line(d, f.skin, 8.5)).join('') +
    line('M118 148L116.500 151', f.shirt, 10) + line('M170 148L171.500 151', f.shirt, 10) +
    (f.tattoo ? `<path d="M113 155l2.500 -1.500M114 158l2.500 -1.500" stroke="#2d5a7a" stroke-width="1.500"/>` : '');
  const hands = [117, 171].map((x) => `<circle cx="${x}" cy="155" r="5" fill="${f.skin}"/>${x === 171 ? (f.hand ?? '') : ''}<circle cx="${x}" cy="155" r="5" fill="url(#ball)"/>`).join('');
  writeFileSync(`varianten/bilder/start-front-${key}.svg`, big.slice(0, from) + head + arms + big.slice(cartonAt, handsAt) + hands + big.slice(end));
  const face = key === 'c' ? `<path d="M2 8Q10 6 11 14Q8 20 2 16Z" fill="${C.light}"/>` : '';
  writeFileSync(`varianten/bilder/truck-${key}.svg`, small.slice(0, smallFrom) +
    `<g transform="translate(92 104)">${SMALL[key]}<path d="M-22 46Q-22 26 0 26T22 46Z" fill="${f.shirt}"/><path d="M-9 30H9V46H-9Z" fill="#ffc81e"/><circle cx="0" cy="13" r="14" fill="${f.skin}"/>${face}<circle cx="-5" cy="13" r="2" fill="#17181c"/><circle cx="5" cy="13" r="2" fill="#17181c"/><path d="M-5 19Q0 23 5 19" stroke="#6d1a1c" stroke-width="2" fill="none" stroke-linecap="round"/>${SMALL_HAIR[key]}</g>` + small.slice(smallEnd));
  // Ausschnitt für die Übersicht: die Figur in der Luke
  writeFileSync(`varianten/bilder/nah-${key}.svg`, (big.slice(0, from) + head + arms + big.slice(cartonAt, handsAt) + hands + big.slice(end)).replace('width="393" height="659" viewBox="0 0 393 659"', 'width="340" height="220" viewBox="90 318 177 114"'));
}
