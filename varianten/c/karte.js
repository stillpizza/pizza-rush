import { animate, BOLD, button, DAYS, isOpen, mount, nextDay, starRow, stars, T, truck } from '../gemeinsam.js';

const W = 393;
const GROUND = 392;
const rect = (x, y, w, h, fill, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${o}/>`;
const windows = (x, y, w, rows, cols, lit = '#cfeafa') => {
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const [wx, wy] = [x + (w / cols) * (c + 0.5) - 13, y + r * 52];
    s += rect(wx - 2, wy - 2, 30, 38, '#fff', 'opacity=".75" rx="2"') + rect(wx, wy, 26, 34, lit) + `<path d="M${wx} ${wy + 17}h26M${wx + 13} ${wy}v34" stroke="#fff" stroke-width="2"/>` + rect(wx - 5, wy + 35, 36, 5, '#f2e6c8');
  }
  return s;
};
const awning = (x, y, w, c) => {
  const n = Math.round(w / 18);
  let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M${x + (i * w) / n} ${y}h${w / n}v20a${w / n / 2} 8 0 0 1 ${-w / n} 0z" fill="${i % 2 ? '#fff' : c}"/>`;
  return s;
};
const building = (x, w, top, color, roof) =>
  rect(x, top, w, GROUND - top, color) + rect(x, top, w, GROUND - top, 'url(#k-sheen)') + rect(x - 6, top - 12, w + 12, 16, roof, 'rx="3"');
const sign = (x, y, w, text, bg, ink = '#fff') => rect(x - w / 2, y - 19, w, 38, bg, 'rx="8" stroke="#fff" stroke-width="2.5"') + T(x, y + 1, text, 22, ink, BOLD);
const glass = (x, y, w, h, fill = '#fff3c9') => rect(x, y, w, h, '#24262c', 'rx="3"') + rect(x + 5, y + 5, w - 10, h - 8, fill);
const door = (x, h = 76) => rect(x, GROUND - h, 42, h, '#24262c', 'rx="3"') + rect(x + 6, GROUND - h + 7, 30, h - 28, '#bfe0f2') + `<circle cx="${x + 35}" cy="${GROUND - 24}" r="2.5" fill="#ffc81e"/>`;
const tree = (x, y, r) => rect(x - 5, y, 10, GROUND - y, '#6e4b35') + `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#k-tree)"/><circle cx="${x - r * 0.6}" cy="${y + r * 0.5}" r="${r * 0.65}" fill="url(#k-tree)"/><circle cx="${x + r * 0.6}" cy="${y + r * 0.45}" r="${r * 0.7}" fill="url(#k-tree)"/>`;

const SKY = [['#8fd0f5', '#dff2fb'], ['#6cc0f2', '#cfeafa'], ['#41a8ec', '#bfe4fa'], ['#5fb4ea', '#ffe7b8'], ['#5a58a8', '#ff9d6b'], ['#2a6fc4', '#ffd48a'], ['#36407f', '#f58aa0']];
const PLACES = [
  () => building(24, 206, 150, '#c0563f', '#e2cbb0') + windows(34, 172, 186, 2, 4) + sign(127, 290, 170, 'DELI', '#1f8a4c') + glass(38, 322, 120, 60) + door(172, 72) + awning(28, 308, 198, '#1f8a4c') + building(240, 140, 196, '#8f8da6', '#d5d4e0') + windows(250, 218, 120, 3, 3),
  () => building(14, 130, 190, '#e5cd9a', '#f2e6c8') + windows(22, 212, 114, 3, 2) + building(154, 226, 164, '#4f8f8d', '#cfe0dc') + windows(164, 186, 206, 1, 4) + sign(267, 262, 200, 'WASCHSALON', '#2f78c9') + glass(168, 290, 146, 92, '#e8f6fc') + [0, 1, 2].map((i) => rect(177 + i * 43, 318, 38, 60, '#fff', 'rx="4" stroke="#a4abb3" stroke-width="2"') + `<circle cx="${196 + i * 43}" cy="351" r="13" fill="#6cc0f2" stroke="#8d949c" stroke-width="4"/>`).join('') + door(326, 92),
  () => rect(0, 250, W, 142, '#b0573f') + Array.from({ length: 9 }, (_, i) => `<path d="M0 ${258 + i * 15}H393" stroke="#8e4231" stroke-width="1.5"/>`).join('') + `<text x="196" y="308" text-anchor="middle" font-size="62" font-weight="700" fill="#ffd84a" stroke="#ff2f7d" stroke-width="12" paint-order="stroke" stroke-linejoin="round" transform="rotate(-5 196 308)">SKATE</text>` + `<path d="M10 392V318Q20 386 110 388V392Z" fill="#8d949c"/><path d="M383 392V318Q373 386 283 388V392Z" fill="#8d949c"/><path d="M6 318H28M365 318H387" stroke="#e8ecef" stroke-width="6" stroke-linecap="round"/>` + tree(60, 226, 34) + tree(338, 220, 38),
  () => building(36, 320, 168, '#b23a2c', '#f2e6c8') + windows(50, 188, 292, 1, 6) + sign(196, 262, 220, 'FEUERWACHE 7', '#1a1b20', '#ffd84a') + [0, 1].map((i) => rect(58 + i * 144, 290, 132, 102, '#f2e6c8') + rect(64 + i * 144, 296, 120, 96, '#d8352b') + [0, 1, 2].map((r) => rect(72 + i * 144, 304 + r * 28, 104, 18, r ? '#b92a20' : '#bfe0f2', 'rx="2"')).join('')).join(''),
  () => building(20, 218, 156, '#54506e', '#8f8da6') + windows(30, 178, 198, 1, 4, '#ffe28a') + sign(129, 256, 190, 'RECORDS', '#ff2f7d') + `<circle cx="129" cy="204" r="0"/>` + glass(34, 288, 136, 94, '#ffe28a') + [0, 1].map((i) => `<circle cx="${70 + i * 64}" cy="336" r="26" fill="#17181c"/><circle cx="${70 + i * 64}" cy="336" r="16" fill="none" stroke="#444" stroke-width="2"/><circle cx="${70 + i * 64}" cy="336" r="9" fill="${i ? '#ffc81e' : '#ff2f7d'}"/>`).join('') + door(184, 96) + building(250, 130, 204, '#c0563f', '#e2cbb0') + windows(258, 226, 114, 3, 3, '#ffe28a'),
  () => building(30, 330, 214, '#d8b98a', '#f2e6c8') + windows(40, 232, 310, 1, 7) + ['#d8352b', '#ffc81e', '#2f78c9'].map((c, i) => { const x = 14 + i * 126; return rect(x + 6, 316, 5, 76, '#6b7078') + rect(x + 105, 316, 5, 76, '#6b7078') + `<path d="M${x} 318L${x + 58} 278L${x + 116} 318Z" fill="${c}"/>` + awning(x, 316, 116, c) + rect(x + 6, 360, 106, 32, '#8a6242', 'rx="3"') + [0, 1, 2].map((k) => rect(x + 16 + k * 32, 344 - (k % 2) * 6, 20, 18 + (k % 2) * 6, ['#4f8f8d', '#ff2f7d', '#e8ecef'][(k + i) % 3], 'rx="2"')).join(''); }).join(''),
  () => rect(0, 340, W, 52, 'url(#k-water)') + `<path d="M-10 214H403" stroke="#8e4231" stroke-width="20"/>` + [60, 333].map((x) => rect(x - 32, 116, 64, 276, '#a4553a') + rect(x - 32, 116, 64, 276, 'url(#k-sheen)') + `<path d="M${x - 16} 340V278q16 -26 32 0V340zM${x - 16} 198V158q16 -26 32 0V198z" fill="#5a58a8" opacity=".55"/>` + rect(x - 38, 106, 76, 14, '#c06a4a', 'rx="3"')).join('') + `<path d="M60 120Q196 290 333 120M60 120Q20 170 -20 196M333 120Q373 170 413 196" stroke="#2a2d35" stroke-width="5" fill="none"/>` + [96, 130, 163, 196, 229, 263, 297].map((x) => `<path d="M${x} ${205 - 85 * ((x - 196) / 136.5) ** 2}V206" stroke="#2a2d35" stroke-width="2"/>`).join(''),
];
const PROPS = '<path d="M0 392H393V424H0Z" fill="#c9c3b7"/><path d="M0 424H393V430H0Z" fill="#a49d92"/><path d="M0 430H393V659H0Z" fill="#4a4e57"/><path d="M0 511H393" stroke="#f7e7a0" stroke-width="5" stroke-dasharray="38 27.5" opacity=".7"/>';

const scene = (i) => {
  const [a, b] = SKY[i];
  let s = `<defs><linearGradient id="sky${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g transform="translate(${i * W} 0)"><rect width="394" height="394" fill="url(#sky${i})"/>`;
  if (i) s += `<defs><linearGradient id="fade${i}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="mask${i}"><rect width="200" height="394" fill="url(#fade${i})"/></mask></defs><rect width="200" height="394" fill="url(#sky${i - 1})" mask="url(#mask${i})"/>`;
  let sky = '';
  for (let k = 0; k < 9; k++) sky += rect(k * 45 - 4, 250 - ((k * 37 + i * 53) % 90), 40, 160, '#40506e', 'opacity=".22"');
  s += sky + PLACES[i]() + PROPS;
  if (!isOpen(i)) s += '<rect width="394" height="659" fill="#17181c" opacity=".66"/>';
  return s + '</g>';
};

let day = nextDay();
let truckAt = day * W + 196;
let camera = day * W;
let root;
const show = () => {
  root.querySelector('#world').setAttribute('transform', `translate(${-camera} 0)`);
  root.querySelector('#truck').setAttribute('transform', `translate(${truckAt} 494)`);
};
const info = () => {
  const { id, weekday, place } = DAYS[day];
  const open = isOpen(day);
  let s = `<rect x="14" y="522" width="365" height="128" rx="22" fill="#141519" opacity=".94"/>`;
  s += DAYS.map((_, i) => `<g data-tap="look:${i}" style="cursor:pointer"><rect x="${40 + i * 45}" y="80" width="44" height="40" fill="#000" fill-opacity="0"/><circle cx="${61 + i * 45}" cy="98" r="${i === day ? 15 : 12}" fill="${stars[i] ? '#141519' : isOpen(i) ? '#ffc81e' : '#8d949c'}" stroke="#fff" stroke-width="${i === day ? 4 : 2}"/>${T(61 + i * 45, 98.5, i + 1, i === day ? 16 : 13, stars[i] || !isOpen(i) ? '#fff' : '#1a1b20')}</g>`).join('');
  s += T(196, 543, `${id} · ${weekday}`, 15, '#ffd84a') + T(196, 567, place, 23, '#fff', BOLD);
  const arrow = (x, to, d) => (to < 0 || to > 6 ? '' : `<g data-tap="look:${to}" style="cursor:pointer"><rect x="${x - 32}" y="582" width="64" height="64" fill="#000" fill-opacity="0"/><circle cx="${x}" cy="616" r="24" fill="url(#k-light)"/><path d="M${x + 4 * d} 607l${-9 * d} 9l${9 * d} 9" stroke="#1a1b20" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`);
  s += arrow(46, day - 1, 1) + arrow(347, day + 1, -1);
  if (open) s += button('green', 196, 617, 214, stars[day] ? 'Noch einmal' : 'Hier verkaufen', `day:${day}`);
  else s += T(196, 616, `Erst ${DAYS[day - 1].id} schaffen`, 18, '#c5ccd2');
  if (stars[day]) s += `<rect x="146" y="126" width="100" height="32" rx="16" fill="#141519"/>${starRow(196, 142, 11, stars[day], 28)}`;
  root.querySelector('#info').innerHTML = s;
};
const look = async (to) => {
  const begin = camera;
  day = Math.max(0, Math.min(6, to));
  info();
  await animate(320, (t) => {
    camera = begin + (day * W - begin) * t;
    show();
  });
};
await mount({
  render(map) {
    root = map;
    map.innerHTML = `<g id="world">${DAYS.map((_, i) => scene(i)).join('')}<g id="truck" pointer-events="none">${truck(272)}</g></g><g id="info"></g>`;
    show();
    info();
  },
  tap(name) {
    if (name.startsWith('look:')) void look(Number(name.slice(5)));
    if (name.startsWith('result:')) {
      const [, i, n] = name.split(':').map(Number);
      if (n && i < 6) setTimeout(() => void look(i + 1), 700);
    }
  },
  move(dx) {
    const scale = 393 / Math.min(innerWidth, (innerHeight * 393) / 659);
    camera = Math.max(-60, Math.min(6 * W + 60, day * W - dx * scale));
    show();
  },
  release(dx) {
    void look(Math.abs(dx) > 40 ? day - Math.sign(dx) : day);
  },
  async drive(i) {
    const [begin, end] = [truckAt, i * W + 196];
    if (begin === end) return;
    root.querySelector('#info').innerHTML = '';
    camera = begin - 196;
    await animate(Math.min(3000, 900 + Math.abs(end - begin) * 2), (t) => {
      truckAt = begin + (end - begin) * t;
      camera = truckAt - 196;
      show();
    });
    day = i;
    info();
  },
});
