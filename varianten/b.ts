import { button, customer, E, gear, H, hint, pizza, played, put, PX, sign, steam, street, TOP, truck } from './gemeinsam';

const signTop = Math.max(58, TOP + 56) + Math.round(E * 0.08);
/** Kante des Tischs. */
const table = H - 318 - Math.round(E * 0.2);
street(table - 371);
sign(signTop);
put(truck(), `left:8px;top:${table - 158}px;transform-origin:0 0;transform:scale(.6)`);
customer(2, 332, table - 6, 0.34);
customer(1, 365, table - 3, 0.34);

put(
  `<svg width="393" height="${H - table + 10}" style="display:block"><defs><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#b9733c"/><stop offset=".25" stop-color="#9a5a2b"/><stop offset="1" stop-color="#5e3216"/></linearGradient><linearGradient id="kante" x2="0" y2="1"><stop stop-color="#f0b878"/><stop offset="1" stop-color="#c78346"/></linearGradient><radialGradient id="glow" cx=".4" cy=".3" r=".7"><stop stop-color="#ffe2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient></defs>
  <rect width="393" height="500" fill="url(#wood)"/>
  ${[-260, -120, -20, 65, 135, 196, 258, 328, 413, 513, 653].map((x) => `<path d="M${196 + (x - 196) * 0.62} 0L${196 + (x - 196) * 1.5} 500" stroke="#3d1f0c" stroke-opacity=".45" stroke-width="2"/>`).join('')}
  <rect width="393" height="500" fill="url(#glow)"/><rect width="393" height="5" fill="url(#kante)"/></svg>`,
  `left:0;top:${table}px;box-shadow:0 -5px 9px #0005`,
);

const width = 338;
const squash = 0.6;
const middle = table + 86 + Math.round(E * 0.07);
// Rundes Holzbrett unter der Pizza.
put(
  `<svg width="393" height="270" style="overflow:visible"><defs><radialGradient id="brett" cx=".4" cy=".3"><stop stop-color="#f3cf98"/><stop offset=".7" stop-color="#dba862"/><stop offset="1" stop-color="#b97f3e"/></radialGradient></defs><ellipse cx="196" cy="137" rx="184" ry="111" opacity=".4"/><ellipse cx="196" cy="129" rx="183" ry="110" fill="#8a5525"/><ellipse cx="196" cy="121" rx="183" ry="110" fill="url(#brett)"/></svg>`,
  `left:0;top:${middle - 117}px`,
);
const plate = put('', `left:${196.5 - width / 2 - 12}px;top:${middle - (width * squash) / 2 - 12}px`);
void pizza({ width, squash, edge: 13 }, [0, 45, 90, 135]).then((whole) => {
  const cx = (12 + width / 2) * PX;
  const cy = (12 + (width * squash) / 2) * PX;
  const far = width * PX;
  // Das Stück hinten rechts, zwischen 0 und 45 Grad.
  const wedge = new Path2D();
  wedge.moveTo(cx, cy);
  wedge.lineTo(cx, cy - far * squash);
  wedge.lineTo(cx + far, cy - far * squash);
  wedge.closePath();
  const slice = document.createElement('canvas');
  slice.width = whole.width;
  slice.height = whole.height;
  slice.style.cssText = whole.style.cssText;
  const ink = slice.getContext('2d')!;
  ink.save();
  ink.clip(wedge);
  ink.drawImage(whole, 0, 0);
  ink.restore();
  const pen = whole.getContext('2d')!;
  pen.shadowColor = 'transparent';
  pen.globalCompositeOperation = 'destination-out';
  pen.fill(wedge);
  plate.append(whole);

  // Schnittkanten: unten am Stück ist der Teig zu sehen.
  const x = 12 + width / 2;
  const y = 12 + (width * squash) / 2;
  const r = width * 0.475;
  const lift = { x: 20, y: -46 };
  const corner = { x: x + r * Math.SQRT1_2, y: y - r * Math.SQRT1_2 * squash };
  const strings = [0.16, 0.3, 0.44, 0.58, 0.7].map((t, i) => {
    const ax = x + (corner.x - x) * t;
    const ay = y + (corner.y - y) * t;
    const bx = ax + lift.x;
    const by = ay + lift.y + 9;
    const thick = [5, 9, 4, 8, 4][i]!;
    const side = (s: number) => `${ax + s * thick} ${ay + 3}Q${(ax + bx) / 2 + s * 0.8} ${(ay + by) / 2 + 9} ${bx + s * thick} ${by}`;
    const [, back = ''] = side(1).split('Q');
    const [q, end] = [back.split(' ').slice(0, 2).join(' '), back.split(' ').slice(2).join(' ')];
    return `<path d="M${side(-1)}L${end}Q${q} ${ax + thick} ${ay + 3}Z" fill="url(#kaese)"/>`;
  });
  const svg = `<svg width="${width + 24}" height="${width}" class="abs" style="overflow:visible;left:0;top:0"><defs><linearGradient id="kaese"><stop stop-color="#fff0b8"/><stop offset=".6" stop-color="#ffd870"/><stop offset="1" stop-color="#eaae3e"/></linearGradient></defs>`;
  put(
    `${svg}<path d="M${x} ${y}V${y - r * squash * 0.98}L${corner.x} ${corner.y}Z" fill="#5d3413" opacity=".38"/><path d="M${x} ${y}V${y - r * squash}l3 0V${y - 4}Z" fill="#e9bd7a"/><g>${strings.join('')}</g></svg>`,
    'left:0;top:0',
    plate,
  );
  const up = put('', `left:${lift.x}px;top:${lift.y}px;filter:drop-shadow(0 7px 5px #0005)`, plate);
  put(
    `${svg}<path d="M${x} ${y}L${corner.x} ${corner.y}V${corner.y + 11}L${x} ${y + 10}Z" fill="#dca45c"/><path d="M${x} ${y + 1}L${corner.x} ${corner.y + 1}V${corner.y + 4}L${x} ${y + 4}Z" fill="#ffe08a"/></svg>`,
    'left:0;top:0',
    up,
  );
  up.append(slice);
});
steam(150, middle - 60, 1.3);
const main = H - 98 - Math.round(E * 0.08);
const text = hint(main + 24);
void text;
document.querySelector<HTMLElement>('.hint')!.style.color = '#fff';
if (played) {
  button('continue', 'green', 196.5, main, 300);
  button('new', 'light', 119, main + 58, 145);
  button('endless', 'light', 274, main + 58, 145);
} else {
  button('new', 'green', 196.5, main, 300);
  button('endless', 'light', 196.5, main + 58, 300);
}
gear();
