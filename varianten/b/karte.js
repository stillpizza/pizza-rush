import { animate, BOLD, DAYS, isOpen, LEFT, mount, nextDay, starRow, stars, T, truck } from '../gemeinsam.js';

const POS = [[104, 604], [104, 526], [138, 448], [138, 370], [104, 292], [104, 214], [138, 136]];
const ROUTE = 'M104 690V503L138 469V349L104 315V193L138 159V40';
const INK = '#1a1b20';

let s = '<rect width="393" height="659" fill="#f3efe4"/>';
s += '<path d="M393 66V300L330 237V150L246 66Z" fill="#bfe0f2"/><path d="M0 330H34L62 358V470L34 498H0Z" fill="#cfe6b8"/><path d="M290 520L320 490H393V620H320L290 590Z" fill="#cfe6b8"/>';
// Andere Linien der Stadt, nur Hintergrund.
for (const [d, c] of [['M-10 180H60L250 370V690', '#7fb2dc'], ['M410 420H300L180 540H-10', '#e59ab8'], ['M330 40V330L240 420H-10', '#9ccdb0']])
  s += `<path d="${d}" stroke="${c}" stroke-width="7" fill="none" stroke-linejoin="round" opacity=".45"/>`;
s += `<path d="${ROUTE}" stroke="#fff" stroke-width="24" fill="none" stroke-linejoin="round"/><path d="${ROUTE}" stroke="#c9c5ba" stroke-width="15" fill="none" stroke-linejoin="round"/><path id="line" d="${ROUTE}" stroke="#ffb800" stroke-width="15" fill="none" stroke-linejoin="round"/>`;

const stop = (i) => {
  const [x, y] = POS[i];
  const { id, weekday, place } = DAYS[i];
  const open = isOpen(i);
  const now = open && !stars[i];
  const left = x + 36;
  const width = 372 - left + 12;
  let n = now
    ? `<rect class="pulse" x="${left - 18}" y="${y - 37}" width="${width + 8}" height="74" rx="18" fill="#ffb800" opacity=".7"/><rect x="${left - 14}" y="${y - 33}" width="${width}" height="66" rx="15" fill="${INK}"/>`
    : `<rect x="${left - 14}" y="${y - 31}" width="${width}" height="62" rx="15" fill="#fff" opacity="${open ? 0.95 : 0.6}"/>`;
  n += `<circle cx="${x}" cy="${y}" r="${now ? 15 : 12}" fill="#fff" stroke="${open ? INK : '#8d949c'}" stroke-width="5"/>`;
  const color = now ? '#fff' : open ? INK : '#868b92';
  n += T(left, y - 11, place, 20, color, `${LEFT} ${BOLD}`) + T(left, y + 14, `${id} · ${weekday}`, 15, now ? '#ffd84a' : open ? '#6b7078' : '#9a9fa5', LEFT);
  if (stars[i]) n += starRow(334, y + 13, 9, stars[i], 21);
  return `<g data-tap="day:${i}" style="cursor:pointer">${n}</g>`;
};

let y = POS[nextDay()][1];
let root;
let line;
const lengthAt = (target) => {
  let [low, high] = [0, line.getTotalLength()];
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (line.getPointAtLength(middle).y > target) low = middle;
    else high = middle;
  }
  return low;
};
const place = () => {
  const length = lengthAt(y);
  const { x } = line.getPointAtLength(length);
  root.querySelector('#truck').setAttribute('transform', `translate(${x - 58} ${y + 22})`);
  line.setAttribute('stroke-dasharray', `${length} 9999`);
};
await mount({
  render(map) {
    root = map;
    map.innerHTML = s + DAYS.map((_, i) => stop(i)).join('') + `<g id="truck" pointer-events="none">${truck(72)}</g>
      ${T(156, 88, stars[6] ? 'Woche 2: Manhattan ist offen' : 'Weiter nach Manhattan: erst 1.7', 14, '#4a4d55', LEFT)}`;
    line = map.querySelector('#line');
    place();
  },
  async drive(i) {
    const [begin, end] = [y, POS[i][1]];
    await animate(Math.min(2600, 500 + Math.abs(end - begin) * 9), (t) => {
      y = begin + (end - begin) * t;
      place();
    });
  },
});
