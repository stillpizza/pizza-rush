import { animate, BOLD, DAYS, isOpen, mount, nextDay, starRow, stars, T, truck } from '../gemeinsam.js';

const house = (x, base, w, h, c, roof, shop, d = 14) => {
  const top = base - h;
  let s = `<ellipse cx="${x + w / 2 + 4}" cy="${base}" rx="${w / 2 + 5}" ry="5" fill="#000" opacity=".2"/><rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${c}"/><rect x="${x}" y="${top}" width="${w}" height="${h}" fill="url(#k-sheen)"/>`;
  s += `<rect x="${x - 1.5}" y="${top - d}" width="${w + 3}" height="${d + 3}" rx="2" fill="${roof}"/><rect x="${x + 3}" y="${top - d + 4}" width="${w - 6}" height="${d - 6}" rx="1.5" fill="#000" opacity=".13"/>`;
  const n = Math.max(2, Math.floor(w / 14));
  for (let y = top + 7; y < base - (shop ? 20 : 8); y += 13) for (let i = 0; i < n; i++) s += `<rect x="${x + (w / n) * (i + 0.5) - 3.5}" y="${y}" width="7" height="8" rx="1" fill="#cfeafa"/>`;
  if (shop) {
    const k = Math.round(w / 7);
    for (let i = 0; i < k; i++) s += `<path d="M${x + (i * w) / k} ${base - 15}h${w / k}v6a${w / k / 2} 3 0 0 1 ${-w / k} 0z" fill="${i % 2 ? '#fff' : shop}"/>`;
    s += `<rect x="${x + 4}" y="${base - 7}" width="${w - 8}" height="7" fill="#24262c"/>`;
  }
  return s;
};
const tree = (x, y, r = 9) => `<ellipse cx="${x + 2}" cy="${y + r}" rx="${r}" ry="3" fill="#000" opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#k-tree)"/>`;
const [R, G, S, V] = [['#c0563f', '#e2cbb0'], ['#4f8f8d', '#cfe0dc'], ['#e5cd9a', '#f2e6c8'], ['#8f8da6', '#d5d4e0']];
const row = (base, list) => list.map(([x, w, h, c, shop]) => house(x, base, w, h, c[0], c[1], shop)).join('');

const Y = [548, 436, 324, 212];
const POS = [[96, Y[0]], [286, Y[0]], [286, Y[1]], [96, Y[1]], [96, Y[2]], [286, Y[2]], [262, Y[3]]];
const ROUTE = `M-40 ${Y[0]}H340V${Y[1]}H54V${Y[2]}H340V${Y[3]}H196V60`;
// Länge auf der Strecke bis zu jeder Station, der Truck hält daneben.
const AT = [136, 326, 380 + 112 + 54, 380 + 112 + 244, 778 + 112 + 42, 778 + 112 + 232, 1176 + 112 + 78];
const PARK = [64, -64, 64, -64, 64, -64, -64];

let s = '<rect width="393" height="659" fill="#d9d4c9"/><rect y="66" width="393" height="82" fill="url(#k-water)"/>';
for (let i = 0; i < 9; i++) s += `<path d="M${10 + i * 45} ${88 + ((i * 17) % 38)}q6 -4 12 0t12 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>`;
s += '<rect y="146" width="393" height="6" fill="#b3aa98"/>';
s += `<path d="${ROUTE}" stroke="#b9b2a4" stroke-width="50" fill="none" stroke-linejoin="round"/><path d="${ROUTE}" stroke="#4a4e57" stroke-width="40" fill="none" stroke-linejoin="round"/><path d="${ROUTE}" stroke="#e9e4d6" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="10 9" fill="none"/>`;
s += `<path id="line" d="${ROUTE}" stroke="#ffc81e" stroke-width="7" fill="none" stroke-linejoin="round"/>`;
for (const x of [170, 216]) s += `<rect x="${x}" y="66" width="6" height="94" fill="#a4553a"/>`;
for (const y of [88, 140]) s += `<rect x="166" y="${y - 22}" width="60" height="9" rx="2" fill="#c06a4a"/><rect x="166" y="${y - 22}" width="8" height="30" fill="#c06a4a"/><rect x="218" y="${y - 22}" width="8" height="30" fill="#c06a4a"/>`;
s += row(190, [[6, 40, 22, R], [50, 46, 26, G], [100, 44, 18, S], [250, 40, 24, V], [294, 44, 18, R], [344, 44, 26, S]]);
s += row(297, [[4, 54, 34, S, '#d8352b'], [64, 50, 42, R, '#ffc81e'], [204, 50, 38, G, '#ff2f7d'], [258, 52, 30, V, '#2f8f45']]);
s += '<rect x="122" y="246" width="74" height="48" rx="12" fill="#8fce78"/>' + tree(138, 262) + tree(160, 256, 11) + tree(182, 268) + tree(148, 280, 8) + tree(174, 284, 8);
s += row(409, [[84, 52, 40, V, '#2f8f45'], [142, 46, 30, R, '#d8352b'], [194, 54, 44, S, '#ffc81e'], [254, 50, 34, G, '#d8352b'], [310, 76, 40, R, '#2f8f45']]);
s += row(521, [[4, 54, 42, G, '#ffc81e'], [64, 50, 34, R, '#2f8f45'], [190, 54, 36, V, '#d8352b'], [250, 58, 44, S, '#ff2f7d']]);
s += '<rect x="120" y="468" width="64" height="50" rx="12" fill="#8fce78"/>' + tree(136, 484) + tree(160, 480, 11) + tree(148, 502, 8) + tree(172, 502, 8);
s += tree(24, 402) + tree(24, 374, 11) + tree(372, 268) + tree(374, 292, 8) + tree(372, 500, 10) + tree(374, 474, 8);
s += row(648, [[4, 60, 44, R, '#d8352b'], [70, 54, 36, S, '#2f8f45'], [130, 62, 48, G, '#ffc81e'], [198, 56, 40, V, '#ff2f7d'], [260, 60, 46, R, '#2f8f45'], [326, 62, 38, S, '#d8352b']]);

const node = (i) => {
  const [x, y] = POS[i];
  const open = isOpen(i);
  const now = open && !stars[i];
  let n = now ? `<circle class="pulse" cx="${x}" cy="${y}" r="39" fill="#ffd84a" opacity=".6"/>` : '';
  n += `<circle cx="${x}" cy="${y + 3}" r="29" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="29" fill="#fff"/><circle cx="${x}" cy="${y}" r="25" fill="${now ? 'url(#k-yellow)' : open ? 'url(#k-black)' : '#8d949c'}"/>`;
  n += T(x, y, DAYS[i].id, 22, now ? '#1a1b20' : open ? '#fff' : '#dfe3e6', BOLD);
  if (stars[i]) n += `<rect x="${x - 33}" y="${y + 23}" width="66" height="23" rx="11.5" fill="#141519"/>${starRow(x, y + 34.5, 8, stars[i], 19)}`;
  return `<g data-tap="day:${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="44" fill="#000" fill-opacity="0"/>${n}</g>`;
};

let at = AT[nextDay()] + PARK[nextDay()];
let flip = -1;
let root;
const place = (length) => {
  const line = root.querySelector('#line');
  const { x, y } = line.getPointAtLength(length);
  const dx = line.getPointAtLength(length + 1).x - x;
  if (Math.abs(dx) > 0.5) flip = Math.sign(dx);
  root.querySelector('#truck').setAttribute('transform', `translate(${x} ${y + 14}) scale(${flip} 1)`);
  line.setAttribute('stroke-dasharray', `${length} 9999`);
};
await mount({
  render(map) {
    root = map;
    map.innerHTML = s + DAYS.map((_, i) => node(i)).join('') + `<g id="truck" pointer-events="none">${truck(66)}</g>
      <rect x="236" y="84" width="146" height="40" rx="12" fill="#141519" opacity=".88"/>${T(309, 96, 'Woche 2: Manhattan', 12.5, '#fff')}${T(309, 113, stars[6] ? 'jetzt offen' : 'erst 1.7 schaffen', 12, '#c5ccd2')}`;
    place(at);
  },
  async drive(i) {
    const [begin, end] = [at, AT[i] + PARK[i]];
    await animate(Math.min(2600, 500 + Math.abs(end - begin) * 5), (t) => place((at = begin + (end - begin) * t)));
  },
});
