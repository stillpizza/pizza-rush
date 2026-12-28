import { seededRandom } from '../core/random';
import type { Piece, PieceKind, Shred } from '../core/spread';
import type { Strewn } from '../core/strew';
import { release } from './canvas';
import { FIELD, type Steps } from './relief';
import { drawSeason } from './season';

/** So hoch ist ein Stück an seiner höchsten Stelle, in Punkten. Weiß im Höhenbild steht dafür. */
export const TALL = 9;

type Pen = CanvasRenderingContext2D;
type Spot = readonly [x: number, y: number];
type Stop = readonly [at: number, color: string];

/** Farbe und Höhe werden in zwei Bilder gezeichnet. Das Licht kommt erst beim Malen dazu. */
interface Pens {
  readonly color: Pen;
  readonly height: Pen;
}

const grey = (value: number) => `rgb(${value},${value},${value})`;

function gradient(pen: CanvasGradient, stops: readonly Stop[]): CanvasGradient {
  for (const [at, color] of stops) pen.addColorStop(at, color);
  return pen;
}
const radial = (pen: Pen, radius: number, ...stops: Stop[]) =>
  gradient(pen.createRadialGradient(0, 0, 0, 0, 0, radius), stops);
const linear = (pen: Pen, [x0, y0]: Spot, [x1, y1]: Spot, ...stops: Stop[]) =>
  gradient(pen.createLinearGradient(x0, y0, x1, y1), stops);

/** Geschlossene weiche Linie durch diese Punkte. */
function blob(spots: readonly Spot[]): Path2D {
  const path = new Path2D();
  const between = (a: Spot, b: Spot): Spot => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  path.moveTo(...between(spots.at(-1)!, spots[0]!));
  spots.forEach((spot, i) => {
    path.quadraticCurveTo(...spot, ...between(spot, spots[(i + 1) % spots.length]!));
  });
  path.closePath();
  return path;
}

/** Ein Kreis, der nicht ganz rund ist. */
function wobble(radius: number, amount: number, random: () => number): Path2D {
  return blob(
    Array.from({ length: 16 }, (_, i): Spot => {
      const angle = (i / 16) * Math.PI * 2;
      const away = radius * (1 + (random() - 0.5) * amount);
      return [Math.cos(angle) * away, Math.sin(angle) * away];
    }),
  );
}

function dot(pen: Pen, color: string, [x, y]: Spot, long: number, wide = long, turn = 0): void {
  pen.fillStyle = color;
  pen.beginPath();
  pen.ellipse(x, y, long, wide, turn, 0, Math.PI * 2);
  pen.fill();
}

function line(pen: Pen, color: string, width: number, spots: readonly Spot[]): void {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.beginPath();
  spots.forEach((spot, i) => (i ? pen.lineTo(...spot) : pen.moveTo(...spot)));
  pen.stroke();
}

function tomato({ color, height }: Pens, random: () => number): void {
  const radius = 18.5;
  const skin = wobble(radius, 0.044, random);
  color.fillStyle = radial(
    color,
    radius,
    [0, '#ffb199'],
    [0.3, '#ff7d5e'],
    [0.72, '#f4472e'],
    [0.86, '#e22c1b'],
    [0.93, '#b9140d'],
    [1, '#a50d0a'],
  );
  color.fill(skin);
  height.fillStyle = radial(
    height,
    radius * 1.02,
    [0, grey(150)],
    [0.8, grey(168)],
    [0.9, grey(150)],
    [1, grey(40)],
  );
  height.fill(skin);
  const chambers = 5 + Math.floor(random() * 2);
  const half = Math.PI / chambers;
  const turn = random() * 6;
  for (let k = 0; k < chambers; k++) {
    const middle = turn + k * half * 2 + (random() - 0.5) * 0.12;
    const spot = (away: number, side: number): Spot => [
      Math.cos(middle + side * half) * radius * away,
      Math.sin(middle + side * half) * radius * away,
    ];
    const chamber = blob([
      spot(0.24, 0),
      spot(0.46, 0.78),
      spot(0.72, 0.78),
      spot(0.84, 0.42),
      spot(0.85, -0.42),
      spot(0.72, -0.78),
      spot(0.46, -0.78),
    ]);
    color.fillStyle = radial(color, radius, [0.2, '#e8502c'], [0.6, '#d62c17'], [0.86, '#c01d10']);
    color.fill(chamber);
    height.fillStyle = grey(98);
    height.fill(chamber);
    for (const [away, side] of [
      [0.48, 0.3],
      [0.5, -0.36],
      [0.69, 0.42],
      [0.71, -0.06],
      [0.68, -0.5],
    ] as const) {
      const seed = spot(away + (random() - 0.5) * 0.05, side);
      const turned = middle + side * half;
      dot(color, '#f6a63c', seed, 2.35, 1.6, turned);
      dot(color, '#ffe9a6', seed, 1.6, 1, turned);
      dot(height, grey(142), seed, 1.6, 1, turned);
    }
  }
}

const CAP: readonly Spot[] = [
  [-19, 3],
  [-18.5, -6],
  [-12, -14],
  [0, -17],
  [12, -14],
  [18.5, -6],
  [19, 3],
  [14.5, 6.5],
  [8, 3.5],
  [5.4, 4],
  [5.2, 9],
  [6.8, 14.5],
  [4, 17.5],
  [-4, 17.5],
  [-6.8, 14.5],
  [-5.2, 9],
  [-5.4, 4],
  [-8, 3.5],
  [-14.5, 6.5],
];

/** Pilz im Längsschnitt: Hut mit brauner Haut, darunter die Lamellen, in der Mitte der Stiel. */
function mushroom({ color, height }: Pens, random: () => number): void {
  const wide = 0.94 + random() * 0.12;
  const outline = blob(CAP.map(([x, y]): Spot => [x * wide, y]));
  for (const [scale, tone, level] of [
    [1, '#a3703f', 70],
    [0.955, '#d9b283', 120],
    [0.905, '#f7e6c8', 150],
    [0.8, '#fff6e2', 160],
  ] as const) {
    for (const [pen, fill] of [
      [color, tone],
      [height, grey(level)],
    ] as const) {
      pen.save();
      pen.scale(scale, scale);
      pen.fillStyle = fill;
      pen.fill(outline);
      pen.restore();
    }
  }
  for (const side of [-1, 1]) {
    const gills = blob(
      (
        [
          [5, -1.5],
          [9, -4.4],
          [14.4, -2],
          [16, 2.4],
          [12.5, 3.2],
          [8, 0.8],
        ] as const
      ).map(([x, y]): Spot => [side * x, y]),
    );
    color.fillStyle = linear(color, [0, -5], [0, 4], [0, '#6d4526'], [1, '#a87547']);
    color.fill(gills);
    height.fillStyle = grey(92);
    height.fill(gills);
    for (let k = 0; k < 6; k++) {
      line(color, 'rgba(70,38,16,.55)', 0.55, [
        [side * (6.6 + k * 1.5), -3.2 + Math.abs(k - 2) * 0.5],
        [side * (7.2 + k * 1.6), 1.2 + k * 0.3],
      ]);
    }
  }
  for (const x of [-2.2, 0.4, 2.6]) {
    line(color, 'rgba(190,150,100,.5)', 0.8, [
      [x, 1 + random() * 3],
      [x * 1.1, 8],
      [x * 1.2, 12 + random() * 3],
    ]);
  }
}

/** Ein kurzer Streifen, gewellt wie in der Pfanne. */
function bacon({ color, height }: Pens, random: () => number): void {
  const long = 16 + random() * 3;
  const wide = 6.6 + random();
  const phase = random() * 6;
  const lift = 1.7 + random() * 0.8;
  const middle = (x: number) => Math.sin(x * 0.24 + phase) * lift;
  const steps = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * long);
  const edge = (x: number, side: number): Spot => {
    const ragged = wide + Math.sin(x * 0.5 + phase * 2 + side) * 0.8;
    const rounded = Math.sqrt(1 - (Math.abs(x) / (long * 1.12)) ** 6);
    return [x, middle(x) + side * ragged * rounded];
  };
  const strip = blob([
    ...steps.map((x) => edge(x, -1)),
    ...[...steps].reverse().map((x) => edge(x, 1)),
  ]);
  color.fillStyle = '#b3241f';
  color.fill(strip);
  height.fillStyle = grey(120);
  height.fill(strip);
  for (const pen of [color, height]) {
    pen.save();
    pen.clip(strip);
  }
  // Mageres und Fett in Bahnen, von der dicken Mitte zum hellen Fettrand.
  for (const [at, width, tone, level] of [
    [-0.1, 1.5, '#c5332a', 165],
    [0.62, 0.7, '#a01c1c', 150],
    [-0.92, 0.62, '#ffd9b8', 185],
    [-0.92, 0.34, '#ffe9d0', 200],
    [0.24, 0.36, '#f8b795', 188],
    [0.24, 0.2, '#ffd9bd', 196],
    [0.98, 0.22, '#f3a98a', 160],
  ] as const) {
    const band = steps.map((x): Spot => [
      x * 1.1,
      middle(x) + at * wide + Math.sin(x * 0.33 + at * 5 + phase) * 0.7,
    ]);
    line(color, tone, width * wide, band);
    line(height, grey(level), width * wide, band);
  }
  for (let x = -long; x < long; x++) {
    const wave = Math.sin(x * 0.55 + phase) * 0.5;
    height.fillStyle = wave > 0 ? `rgba(255,255,255,${wave * 0.55})` : `rgba(0,0,0,${-wave * 0.6})`;
    height.fillRect(x, -wide * 2, 1.05, wide * 4);
  }
  color.restore();
  height.restore();
}

/** Eine Scheibe Salami: dunkelrot mit hellen Fettstückchen, der Rand wölbt sich. */
function salami({ color, height }: Pens, random: () => number): void {
  const radius = 19;
  const disc = wobble(radius, 0.03, random);
  color.fillStyle = radial(
    color,
    radius,
    [0, '#c23a30'],
    [0.7, '#a92822'],
    [0.88, '#8f1b1a'],
    [0.95, '#6b1012'],
    [1, '#540b0e'],
  );
  color.fill(disc);
  height.fillStyle = radial(
    height,
    radius,
    [0, grey(105)],
    [0.62, grey(118)],
    [0.86, grey(200)],
    [0.95, grey(190)],
    [1, grey(60)],
  );
  height.fill(disc);
  const bits = 26;
  for (let i = 0; i < bits; i++) {
    const away = Math.sqrt((i + 0.6) / bits) * radius * 0.84;
    const angle = i * 2.39996 + random() * 0.7;
    const spot: Spot = [Math.cos(angle) * away, Math.sin(angle) * away];
    const size = 0.7 + random() * 1.15;
    dot(color, '#e58b77', spot, size * 1.69, size * 1.25, angle);
    dot(color, '#ffe3d0', spot, size * 1.35, size, angle);
    dot(height, 'rgba(255,255,255,.14)', spot, size * 1.35, size, angle);
  }
}

/** Ein Ring Paprika: außen gewölbte Haut, innen helles Fleisch, in der Mitte offen. */
function pepper({ color, height }: Pens, random: () => number): void {
  const lobes = 3 + Math.floor(random() * 2);
  const phase = random() * 6;
  const squeeze = 0.86 + random() * 0.14;
  const at = (angle: number, away: number): Spot => [
    Math.cos(angle) * away,
    Math.sin(angle) * away * squeeze,
  ];
  const ring = (grow: number) =>
    Array.from({ length: 29 }, (_, i) => {
      const angle = (i / 28) * Math.PI * 2;
      return at(angle, 17 * grow * (1 + 0.13 * Math.cos(lobes * angle + phase)));
    });
  line(color, '#1d6b1c', 7.2, ring(1));
  line(color, '#3a9a2b', 5.6, ring(1));
  line(color, '#8ecb57', 3.4, ring(0.93));
  line(color, '#c9e88e', 1.7, ring(0.9));
  line(height, grey(70), 7.2, ring(1));
  line(height, grey(190), 4.2, ring(1.01));
  // Die Ansätze der Trennwände zeigen nach innen.
  for (let k = 0; k < lobes; k++) {
    const angle = ((k + 0.5) * 2 * Math.PI - phase) / lobes;
    line(color, '#a9d873', 2.6, [at(angle, 13.5), at(angle, 9.5)]);
    line(height, grey(140), 2.4, [at(angle, 13.5), at(angle, 9.5)]);
  }
}

/** Rote Zwiebel: ineinanderliegende Ringe mit violettem Rand. */
function onion({ color, height }: Pens, random: () => number): void {
  for (const [radius, from, long] of [
    [18, random() * 6, 6.4],
    [11.4, random() * 6, 5 + random()],
    [5.4, random() * 6, 4.4 + random()],
  ] as const) {
    const squeeze = 0.8 + random() * 0.16;
    const [x, y] = [(random() - 0.5) * 3, (random() - 0.5) * 3];
    const arc = (grow: number) =>
      Array.from({ length: 30 }, (_, i): Spot => {
        const angle = from + (i / 29) * long;
        const away = radius * grow;
        return [x + Math.cos(angle) * away, y + Math.sin(angle) * away * squeeze];
      });
    line(color, '#7a1f5c', 4.4, arc(1));
    line(color, '#b2458c', 3, arc(1));
    line(color, '#f6dcec', 2.3, arc(0.93));
    line(color, '#fff6fb', 1, arc(0.93));
    line(height, grey(80), 4.6, arc(1));
    line(height, grey(205), 2.6, arc(1));
  }
}

/** Büschel des Brokkoliröschens mit Ort und Größe, das vorderste zuletzt. */
const FLORETS: readonly (readonly [x: number, y: number, size: number])[] = [
  [-13, -1, 7],
  [13, -1, 7],
  [-7.5, -8.5, 8],
  [7.5, -8.5, 8],
  [0, -3, 7.5],
  [0, -13, 7.5],
];

/** Ein halbiertes Röschen: heller Stiel, darüber krause dunkelgrüne Knospen. */
function broccoli({ color, height }: Pens, random: () => number): void {
  const stem = blob([
    [-4.4, 18],
    [-4.8, 9],
    [-11, 0],
    [-6, -4],
    [6, -4],
    [11, 0],
    [4.8, 9],
    [4.4, 18],
    [0, 19.5],
  ]);
  color.fillStyle = linear(
    color,
    [-8, 0],
    [8, 0],
    [0, '#8fbf5a'],
    [0.45, '#d6eba2'],
    [1, '#7fae4c'],
  );
  color.fill(stem);
  height.fillStyle = grey(120);
  height.fill(stem);
  for (const x of [-1.7, 1.2]) {
    line(color, 'rgba(110,150,60,.55)', 0.7, [
      [x * 0.8, 17],
      [x, 8],
      [x * 3, 1],
    ]);
  }
  const buds = 30;
  for (const [x, y, size] of FLORETS) {
    dot(color, '#184f1b', [x, y], size);
    dot(height, grey(120), [x, y], size);
    for (let i = 0; i < buds; i++) {
      const away = Math.sqrt((i + 0.5) / buds) * size;
      const angle = i * 2.39996 + random();
      const spot: Spot = [x + Math.cos(angle) * away, y + Math.sin(angle) * away];
      const tone = random();
      const green = tone > 0.66 ? '#5fae3f' : tone > 0.3 ? '#3b8a2e' : '#2a7026';
      dot(color, green, spot, 1.45 + random() * 0.5);
      dot(height, grey(150 + Math.round(90 * (1 - away / size) + random() * 15)), spot, 1.3);
    }
  }
}

const KERNEL: readonly Spot[] = [
  [-5.6, -1.6],
  [-2.6, -4.8],
  [2.8, -5.4],
  [6, -2.6],
  [6, 2.6],
  [2.8, 5.4],
  [-2.6, 4.8],
  [-5.6, 1.6],
];

/** Ein loses Maiskorn: prall und goldgelb, am Ansatz heller. */
function corn({ color, height }: Pens, random: () => number): void {
  const kernel = blob(KERNEL.map(([x, y]): Spot => [x, y * (0.92 + random() * 0.16)]));
  color.fillStyle = radial(
    color,
    7,
    [0, '#ffd83a'],
    [0.5, '#ffc31a'],
    [0.82, '#f0a008'],
    [1, '#c97a02'],
  );
  color.fill(kernel);
  dot(color, '#fff0b0', [-4, 0], 1.7, 2.3);
  height.fillStyle = radial(height, 7, [0, grey(235)], [0.6, grey(205)], [1, grey(60)]);
  height.fill(kernel);
}

/** Ein Ring schwarze Olive. Heller als in echt, sonst verschwindet er auf dunklem Grund. */
function olive({ color, height }: Pens, random: () => number): void {
  const squeeze = 0.88 + random() * 0.12;
  const ring = (radius: number) =>
    Array.from({ length: 25 }, (_, i): Spot => {
      const angle = (i / 24) * Math.PI * 2;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius * squeeze];
    });
  line(color, '#2a1d33', 6.2, ring(6.3));
  line(color, '#4d3a59', 4.8, ring(6.3));
  line(color, '#7a6276', 2.4, ring(5.1));
  line(color, '#b39a9a', 1.1, ring(4.1));
  line(height, grey(70), 6, ring(6.3));
  line(height, grey(215), 3, ring(6.5));
}

/** Eine Scheibe Aubergine: dunkelviolette Schale, helles Fleisch mit vier Bögen aus Kernen. */
function eggplant({ color, height }: Pens, random: () => number): void {
  const skin = wobble(19.5, 0.05, random);
  color.fillStyle = '#4a1569';
  color.fill(skin);
  height.fillStyle = grey(165);
  height.fill(skin);
  const flesh = wobble(16.4, 0.05, random);
  color.fillStyle = radial(
    color,
    17,
    [0, '#fff6d8'],
    [0.6, '#f6e9bf'],
    [0.9, '#e6d79c'],
    [1, '#b7a56c'],
  );
  color.fill(flesh);
  height.fillStyle = radial(height, 17, [0, grey(140)], [0.85, grey(150)], [1, grey(120)]);
  height.fill(flesh);
  const turn = random() * 6;
  for (let bow = 0; bow < 4; bow++) {
    const middle = turn + (bow * Math.PI) / 2;
    for (let i = 0; i < 6; i++) {
      const angle = middle + (i / 5 - 0.5) * 1.05;
      const away = 9.6 + Math.sin(i * 2.4) * 1.7 + random() * 1.2;
      const seed: Spot = [Math.cos(angle) * away, Math.sin(angle) * away];
      dot(color, '#a98242', seed, 1.5, 0.95, angle);
      dot(color, '#d9b877', seed, 0.8, 0.5, angle);
      dot(height, grey(105), seed, 1.5, 0.95, angle);
    }
  }
}

/** Eine Scheibe Mozzarella: weiß und feucht. Der graue Rand hebt sie von weißem Papier ab. */
function mozzarella({ color, height }: Pens, random: () => number): void {
  const disc = wobble(19, 0.12, random);
  color.fillStyle = radial(
    color,
    19.5,
    [0, '#ffffff'],
    [0.62, '#fbfaf6'],
    [0.86, '#dfe3e6'],
    [0.95, '#b4bcc4'],
    [1, '#8f99a3'],
  );
  color.fill(disc);
  height.fillStyle = radial(
    height,
    19.5,
    [0, grey(190)],
    [0.7, grey(182)],
    [0.9, grey(150)],
    [1, grey(50)],
  );
  height.fill(disc);
  for (let i = 0; i < 7; i++) {
    const angle = random() * 6.3;
    const away = random() * 13;
    const [x, y] = [Math.cos(angle) * away, Math.sin(angle) * away];
    line(height, 'rgba(0,0,0,.16)', 1.6, [
      [x - 5, y + random() * 3],
      [x, y],
      [x + 5, y + random() * 3],
    ]);
  }
}

/** Ein breites, glattes Blatt, dessen Hälften sich wölben. */
function basil({ color, height }: Pens, random: () => number): void {
  const long = 21 + random() * 4;
  const wide = 12 + random() * 2;
  const side: readonly Spot[] = [
    [-0.72, 0.75],
    [-0.2, 1],
    [0.4, 0.8],
    [0.86, 0.3],
  ];
  const leaf = blob([
    [-long, 0],
    ...side.map(([x, y]): Spot => [x * long, -y * wide]),
    [long * 1.04, 0],
    ...[...side].reverse().map(([x, y]): Spot => [x * long, y * wide]),
  ]);
  color.fillStyle = linear(
    color,
    [0, -wide],
    [0, wide],
    [0, '#5cc03f'],
    [0.48, '#38a02d'],
    [0.52, '#2c8c28'],
    [1, '#1f7020'],
  );
  color.fill(leaf);
  height.fillStyle = grey(90);
  height.fill(leaf);
  height.save();
  height.clip(leaf);
  for (const half of [-1, 1]) {
    const y = half * wide * 0.52;
    height.fillStyle = gradient(height.createRadialGradient(0, y, 1, 0, y, wide * 1.5), [
      [0, grey(255)],
      [0.45, grey(210)],
      [1, grey(80)],
    ]);
    height.fillRect(-long * 1.1, half > 0 ? 0 : -wide * 1.1, long * 2.2, wide * 1.1);
  }
  const veins = (pen: Pen, tone: string, width: number) => {
    for (const x of [-10, -2, 6]) {
      for (const half of [-1, 1]) {
        line(pen, tone, width, [
          [x, 0],
          [x + 4.6, half * 4.2],
          [x + 8.4, half * 9],
        ]);
      }
    }
  };
  veins(height, 'rgba(0,0,0,.4)', 1.1);
  height.restore();
  line(color, '#a5e07c', 1.2, [
    [-long - 5, 0.4],
    [long * 0.9, 0],
  ]);
  veins(color, 'rgba(170,230,130,.5)', 0.6);
}

/** Halbe Breite des Blatts von Rucola vom Stiel zur Spitze: schmal mit tiefen Zacken. */
const ROCKET: readonly Spot[] = [
  [-1, 0.9],
  [-0.55, 1.1],
  [-0.53, 6.4],
  [-0.33, 2.4],
  [-0.12, 2.9],
  [-0.09, 9],
  [0.12, 3.4],
  [0.28, 4.6],
  [0.44, 9],
  [0.72, 8.4],
  [0.93, 4.4],
];

/** Ein langes, schmales Blatt mit Zacken. */
function rocket({ color, height }: Pens, random: () => number): void {
  const long = 27 + random() * 5;
  const bow = (random() - 0.5) * 9;
  const middle = (x: number) => Math.sin(((x / long + 1) / 2) * Math.PI) * bow;
  const edge = (side: number) =>
    ROCKET.map(([x, wide]): Spot => [x * long, middle(x * long) + side * wide]);
  const leaf = new Path2D();
  const [upper, lower] = [edge(-1), edge(1).reverse()];
  leaf.moveTo(...upper[0]!);
  for (const spot of upper) leaf.lineTo(...spot);
  leaf.quadraticCurveTo(long * 1.06, middle(long), ...lower[0]!);
  for (const spot of lower) leaf.lineTo(...spot);
  leaf.closePath();
  const green = linear(
    color,
    [-long, 0],
    [long, 0],
    [0, '#a9cf58'],
    [0.4, '#6d9f35'],
    [1, '#4a7a26'],
  );
  for (const [pen, fill, width] of [
    [color, green, 1.6],
    [height, grey(130), 1.2],
  ] as const) {
    pen.lineJoin = 'round';
    pen.fillStyle = fill;
    pen.strokeStyle = fill;
    pen.lineWidth = width;
    pen.fill(leaf);
    pen.stroke(leaf);
  }
  const rib = Array.from({ length: 14 }, (_, i): Spot => {
    const x = (i * 0.149 - 1.08) * long;
    return [x, middle(x)];
  });
  line(height, grey(172), 2.8, rib);
  line(color, '#b9dc7e', 1, rib);
}

/** Dünn gehobelt: kantig gebrochen und leicht gewellt. */
function parmesan({ color, height }: Pens, random: () => number): void {
  const long = 15 + random() * 7;
  const wide = 6 + random() * 3.5;
  const chip = () => (random() - 0.5) * 3.4;
  const flake = new Path2D();
  const outline: readonly Spot[] = [
    [-1, -0.5],
    [-0.55, -1],
    [-0.1, -0.8],
    [0.35, -1.05],
    [0.9, -0.55],
    [1, 0.25],
    [0.55, 0.7],
    [0.2, 1.05],
    [-0.3, 0.75],
    [-0.8, 0.95],
  ];
  outline.forEach(([x, y], i) => {
    const spot: Spot = [x * long + chip(), y * wide + chip()];
    if (i) flake.lineTo(...spot);
    else flake.moveTo(...spot);
  });
  flake.closePath();
  const pale = linear(
    color,
    [-long, -wide],
    [long, wide],
    [0, '#fff2c2'],
    [0.5, '#ffe6a4'],
    [1, '#f7d37e'],
  );
  const wavy = linear(
    height,
    [-long, 0],
    [long, 0],
    [0, grey(190)],
    [0.22, grey(120)],
    [0.5, grey(175)],
    [0.78, grey(115)],
    [1, grey(200)],
  );
  for (const [pen, fill] of [
    [color, pale],
    [height, wavy],
  ] as const) {
    pen.lineJoin = 'round';
    pen.lineWidth = 1.2;
    pen.fillStyle = fill;
    pen.strokeStyle = fill;
    pen.fill(flake);
    pen.stroke(flake);
  }
  color.save();
  color.clip(flake);
  for (let k = -4; k < 5; k++) {
    line(color, 'rgba(222,170,76,.4)', 0.6, [
      [k * 4.7 + chip(), -wide * 1.4],
      [k * 4.7 + 2 + chip(), wide * 1.4],
    ]);
  }
  color.restore();
}

const SHAPE_OF: Record<PieceKind, (pens: Pens, random: () => number) => void> = {
  tomato,
  mushroom,
  bacon,
  salami,
  pepper,
  onion,
  broccoli,
  corn,
  olive,
  eggplant,
  mozzarella,
  basil,
  rocket,
  parmesan,
};

function drawPiece(pens: Pens, { kind, x, y, turn, size, shape }: Piece): void {
  const both = [pens.color, pens.height];
  for (const pen of both) {
    pen.save();
    pen.translate(x, y);
    pen.rotate(turn);
    pen.scale(size, size);
  }
  SHAPE_OF[kind](pens, seededRandom(shape * 7 + 3 + kind.length));
  for (const pen of both) pen.restore();
}

function drawShred(pens: Pens, { x, y, turn, length, bend, tone }: Shred): void {
  const curve = (pen: Pen, color: string, width: number) => {
    pen.save();
    pen.translate(x, y);
    pen.rotate(turn);
    pen.lineCap = 'round';
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.beginPath();
    pen.moveTo(-length, 0);
    pen.quadraticCurveTo(0, bend, length, 0);
    pen.stroke();
    pen.restore();
  };
  const light = tone > 0.5;
  curve(pens.color, light ? '#f7cf62' : '#f3c14c', 4);
  curve(pens.color, light ? '#ffeba6' : '#ffe08a', 2.8);
  curve(pens.height, grey(60), 4.2);
  curve(pens.height, grey(92), 2.6);
}

/** Was aufliegt, von unten nach oben. */
export interface Load {
  readonly shredsBelow?: readonly Shred[];
  readonly pieces?: readonly Piece[];
  readonly shredsAbove?: readonly Shred[];
  /** Extras Zug für Zug. Was später kam, liegt oben. */
  readonly strewn?: readonly Strewn[];
}

/** Farbe mit Deckkraft und Höhe, je vier Werte pro Bildpunkt. Die Höhe steht im ersten. */
export interface Layer {
  readonly color: Uint8ClampedArray;
  readonly height: Uint8ClampedArray;
}

/** Zeichnet die Stücke in ein quadratisches Feld. */
export type Draw = (load: Load, size: number, field?: number) => Steps<Layer>;

/** So viele Raspel werden am Stück gezeichnet. */
const SHREDS_AT_ONCE = 40;

export const drawLoad: Draw = function* (load, size, field = FIELD) {
  const pen = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    // Das Bild wird gleich ausgelesen, deshalb nicht erst in die Grafikkarte.
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.scale(size / field, size / field);
    context.translate(field / 2, field / 2);
    return context;
  };
  const pens: Pens = { color: pen(), height: pen() };
  const { shredsBelow = [], pieces = [], shredsAbove = [], strewn = [] } = load;
  for (const [i, shred] of shredsBelow.entries()) {
    drawShred(pens, shred);
    if (i % SHREDS_AT_ONCE === 0) yield;
  }
  for (const piece of pieces) {
    drawPiece(pens, piece);
    yield;
  }
  for (const [i, shred] of shredsAbove.entries()) {
    drawShred(pens, shred);
    if (i % SHREDS_AT_ONCE === 0) yield;
  }
  const season = strewn.some(({ oil, crumbs }) => oil.length + crumbs.length > 0);
  const own: Pens | null = season ? { color: pen(), height: pen() } : null;
  for (const stroke of strewn) {
    for (const piece of stroke.pieces) {
      drawPiece(pens, piece);
      yield;
    }
    if (own && stroke.oil.length + stroke.crumbs.length > 0) yield* drawSeason(pens, own, stroke);
  }
  if (own) release(own.color.canvas, own.height.canvas);
  const color = pens.color.getImageData(0, 0, size, size).data;
  yield;
  const height = pens.height.getImageData(0, 0, size, size).data;
  release(pens.color.canvas, pens.height.canvas);
  return { color, height };
};
