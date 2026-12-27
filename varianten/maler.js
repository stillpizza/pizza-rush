// Malt eine Pizza von oben: jede Schicht hat Farbe und Höhe, das Licht kommt von links oben.
// Maße in Punkten, Mitte bei 0. Die Zeichenfläche ist 300 Punkte breit.
export const FELD = 300;
const RAND = 146;
const SAUCE = 119;

// ---------- Zufall ----------
export function zufall(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
const TAFEL = (() => { const r = zufall(77); return Float32Array.from({ length: 8192 }, (_, i) => (i % 2 ? Math.sin : Math.cos)(Math.floor(i / 2) * 2.399963 + r() * 0.0)); })();
const ecke = (x, y, kanal) => { let h = (x * 374761393 + y * 668265263 + kanal * 1442695040) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) & 4095) * 2; };
/** Weiches Rauschen, meist von 0 bis 1. */
function rausch(x, y, kanal) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = ecke(xi, yi, kanal), b = ecke(xi + 1, yi, kanal), c = ecke(xi, yi + 1, kanal), d = ecke(xi + 1, yi + 1, kanal);
  const p = TAFEL[a] * fx + TAFEL[a + 1] * fy, q = TAFEL[b] * (fx - 1) + TAFEL[b + 1] * fy;
  const r = TAFEL[c] * fx + TAFEL[c + 1] * (fy - 1), s = TAFEL[d] * (fx - 1) + TAFEL[d + 1] * (fy - 1);
  const o = p + (q - p) * u;
  return 0.5 + (o + (r + (s - r) * u - o) * v) * 0.78;
}
const weich = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Farbverlauf als Tabelle mit 256 Stufen. */
function verlauf(...stellen) {
  const t = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const p = i / 255;
    let k = 0;
    while (k < stellen.length - 2 && p > stellen[k + 1][0]) k++;
    const [[p0, c0], [p1, c1]] = [stellen[k], stellen[k + 1]];
    const m = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
    const [a, b] = [hex(c0), hex(c1)];
    for (let j = 0; j < 3; j++) t[i * 3 + j] = a[j] + (b[j] - a[j]) * m;
  }
  return t;
}

const TEIG = verlauf([0, '#fdf0d2'], [0.18, '#fbdfa8'], [0.36, '#f5bd63'], [0.52, '#e2923a'], [0.68, '#b7601f'], [0.84, '#6b3012'], [1, '#22120c']);
const KAESE = verlauf([0, '#fff0b8'], [0.2, '#ffdc80'], [0.4, '#fdb944'], [0.6, '#e88a28'], [0.78, '#a9531a'], [0.9, '#5d2a12'], [1, '#22120c']);

/** Wie weit alles ist, je Backstufe. */
export const STUFE = {
  raw: { teig: 0.06, flecken: 0, kaese: 0, blasen: 0, sauce: '#df3a22', tief: '#b8210f', glanz: 0.5 },
  light: { teig: 0.24, flecken: 0.08, kaese: 0.12, blasen: 0.04, sauce: '#d5341b', tief: '#a81c0d', glanz: 0.55 },
  classic: { teig: 0.4, flecken: 0.3, kaese: 0.25, blasen: 0.46, sauce: '#c42c14', tief: '#8f170a', glanz: 0.5 },
  crisp: { teig: 0.55, flecken: 0.42, kaese: 0.35, blasen: 0.58, sauce: '#a5210f', tief: '#701006', glanz: 0.36 },
  burnt: { teig: 0.97, flecken: 0.12, kaese: 0.95, blasen: 0.2, sauce: '#3a140c', tief: '#1d0a07', glanz: 0.08 },
};

// ---------- Felder ----------
const lager = new Map();
/** Rauschfelder für eine Auflösung. Sie sind für jede Pizza gleich und werden nur einmal gerechnet. */
function felder(n) {
  if (lager.has(n)) return lager.get(n);
  const s = n / FELD;
  const f = Object.fromEntries(['weg', 'rand', 'grob', 'mittel', 'fein', 'blase', 'lauf', 'strich', 'fett', 'quer'].map((k) => [k, new Float32Array(n * n)]));
  for (let j = 0, i = 0; j < n; j++) {
    const y = (j + 0.5) / s - FELD / 2;
    for (let k = 0; k < n; k++, i++) {
      const x = (k + 0.5) / s - FELD / 2;
      const r = Math.hypot(x, y);
      if (r > RAND + 4) { f.weg[i] = r; continue; }
      const kante = rausch(x / 52 + 9, y / 52 + 9, 1) - 0.5;
      f.weg[i] = r + kante * 3.4;
      f.rand[i] = r + kante * 9 + (rausch(x / 19, y / 19, 2) - 0.5) * 5.5;
      const m = rausch(x / 13 + 3, y / 13 + 5, 3), g = rausch(x / 33 + 7, y / 33 + 2, 4), e = rausch(x / 5.2, y / 5.2, 5);
      f.grob[i] = g; f.mittel[i] = m; f.fett[i] = rausch(x / 7.5 + 60, y / 7.5 + 21, 10);
      f.quer[i] = (f.rand[i] - SAUCE) / Math.max(1, f.rand[i] - SAUCE + RAND - f.weg[i]);
      f.fein[i] = e * 0.6 + rausch(x / 2.4, y / 2.4, 6) * 0.4;
      f.blase[i] = rausch(x / 14 + 31, y / 14 + 17, 7) * 0.84 + e * 0.16;
      f.strich[i] = Math.sin(r / 2.9 + Math.atan2(y, x) + g * 7) * 0.5 + 0.5;
      f.lauf[i] = rausch(x / 23 + 40.5, y / 23 + 11.5, 8) * 0.74 + rausch(x / 12 + 4, y / 12 + 8, 9) * 0.23 + e * 0.03;
    }
  }
  lager.set(n, f);
  return f;
}

/** Weichzeichner, zweimal in jede Richtung. */
function wisch(quelle, n, radius) {
  const r = Math.max(1, Math.round(radius));
  let a = Float32Array.from(quelle), b = new Float32Array(n * n);
  const w = 1 / (2 * r + 1);
  for (let runde = 0; runde < 2; runde++) {
    for (let j = 0; j < n; j++) {
      const o = j * n;
      let summe = a[o] * (r + 1);
      for (let k = 0; k < r; k++) summe += a[o + k];
      for (let k = 0; k < n; k++) { summe += a[o + Math.min(n - 1, k + r)]; b[k * n + j] = summe * w; summe -= a[o + Math.max(0, k - r)]; }
    }
    for (let j = 0; j < n; j++) {
      const o = j * n;
      let summe = b[o] * (r + 1);
      for (let k = 0; k < r; k++) summe += b[o + k];
      for (let k = 0; k < n; k++) { summe += b[o + Math.min(n - 1, k + r)]; a[k * n + j] = summe * w; summe -= b[o + Math.max(0, k - r)]; }
    }
  }
  return a;
}

const flaeche = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };

// ---------- Zutaten ----------
/** Geschlossene weiche Linie durch Punkte. */
function rund(p) {
  const w = new Path2D();
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  w.moveTo(...m(p.at(-1), p[0]));
  p.forEach((q, i) => w.quadraticCurveTo(q[0], q[1], ...m(q, p[(i + 1) % p.length])));
  w.closePath();
  return w;
}
const scheibe = (r, rnd, wackel = 0.03, ecken = 16) => rund(Array.from({ length: ecken }, (_, i) => {
  const a = (i / ecken) * Math.PI * 2, q = r * (1 + (rnd() - 0.5) * 2 * wackel);
  return [Math.cos(a) * q, Math.sin(a) * q];
}));
const strahl = (c, r, ...stellen) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); stellen.forEach(([p, f]) => g.addColorStop(p, f)); return g; };
const grau = (v) => `rgb(${v},${v},${v})`;

/** Je Zutat Farbe `f` und Höhe `h` (0 bis 255 entspricht 0 bis HOCH Punkten). */
const HOCH = 9;
const MALE = {
  tomato(f, h, rnd) {
    const r = 18.5;
    const haut = scheibe(r, rnd, 0.022);
    f.fillStyle = strahl(f, r, [0, '#ffb199'], [0.3, '#ff7d5e'], [0.72, '#f4472e'], [0.86, '#e22c1b'], [0.93, '#b9140d'], [1, '#a50d0a']); f.fill(haut);
    h.fillStyle = strahl(h, r * 1.02, [0, grau(150)], [0.8, grau(168)], [0.9, grau(150)], [1, grau(40)]); h.fill(haut);
    const kammern = 5 + Math.floor(rnd() * 2);
    const dreh = rnd() * 6;
    for (let k = 0; k < kammern; k++) {
      const w = dreh + (k / kammern) * Math.PI * 2 + (rnd() - 0.5) * 0.12, b = Math.PI / kammern;
      const p = (q, d) => [Math.cos(w + d) * r * q, Math.sin(w + d) * r * q];
      const kammer = rund([p(0.24, 0), p(0.46, b * 0.78), p(0.72, b * 0.78), p(0.84, b * 0.42), p(0.85, -b * 0.42), p(0.72, -b * 0.78), p(0.46, -b * 0.78)]);
      f.fillStyle = strahl(f, r, [0.2, '#e8502c'], [0.6, '#d62c17'], [0.86, '#c01d10']); f.fill(kammer);
      h.fillStyle = grau(98); h.fill(kammer);
      for (const [q, d] of [[0.48, 0.3], [0.5, -0.36], [0.69, 0.42], [0.71, -0.06], [0.68, -0.5]]) {
        const [x, y] = p(q + (rnd() - 0.5) * 0.05, d * b);
        for (const c of [f, h]) {
          c.save(); c.translate(x, y); c.rotate(w + d * b);
          if (c === f) { c.fillStyle = '#f6a63c'; c.beginPath(); c.ellipse(0, 0, 2.35, 1.6, 0, 0, 7); c.fill(); c.fillStyle = '#ffe9a6'; }
          else c.fillStyle = grau(142);
          c.beginPath(); c.ellipse(0.15, 0, 1.6, 1, 0, 0, 7); c.fill(); c.restore();
        }
      }
    }
  },
  mushroom(f, h, rnd) {
    const q = 0.94 + rnd() * 0.12;
    const hut = rund([[-19, 3], [-18.5, -6], [-12, -14], [0, -17], [12, -14], [18.5, -6], [19, 3], [14.5, 6.5], [8, 3.5], [5.4, 4], [5.2, 9], [6.8, 14.5], [4, 17.5], [-4, 17.5], [-6.8, 14.5], [-5.2, 9], [-5.4, 4], [-8, 3.5], [-14.5, 6.5]].map(([x, y]) => [x * q, y]));
    f.fillStyle = '#a3703f'; f.fill(hut);
    h.fillStyle = grau(70); h.fill(hut);
    for (const [m, c, v] of [[0.955, '#d9b283', 120], [0.905, '#f7e6c8', 150], [0.8, '#fff6e2', 160]]) {
      f.save(); f.scale(m, m); f.fillStyle = c; f.fill(hut); f.restore();
      h.save(); h.scale(m, m); h.fillStyle = grau(v); h.fill(hut); h.restore();
    }
    for (const s of [-1, 1]) {
      const l = rund([[s * 5, -1.5], [s * 9, -4.4], [s * 14.4, -2], [s * 16, 2.4], [s * 12.5, 3.2], [s * 8, 0.8]]);
      const g = f.createLinearGradient(0, -5, 0, 4); g.addColorStop(0, '#6d4526'); g.addColorStop(1, '#a87547'); f.fillStyle = g; f.fill(l);
      h.fillStyle = grau(92); h.fill(l);
      f.strokeStyle = 'rgba(70,38,16,.55)'; f.lineWidth = 0.55; f.beginPath();
      for (let k = 0; k < 6; k++) { f.moveTo(s * (6.6 + k * 1.5), -3.2 + Math.abs(k - 2) * 0.5); f.lineTo(s * (7.2 + k * 1.6), 1.2 + k * 0.3); } f.stroke();
    }
    f.strokeStyle = 'rgba(190,150,100,.5)'; f.lineWidth = 0.8; f.lineCap = 'round'; f.beginPath();
    for (const x of [-2.2, 0.4, 2.6]) { f.moveTo(x, 1 + rnd() * 3); f.quadraticCurveTo(x + rnd() - 0.5, 8, x * 1.2, 12 + rnd() * 3); } f.stroke();
  },
  bacon(f, h, rnd) {
    const l = 16 + rnd() * 3, b = 6.6 + rnd(), phase = rnd() * 6, hub = 1.7 + rnd() * 0.8;
    const y = (x) => Math.sin(x * 0.24 + phase) * hub;
    const xs = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * l);
    const rand = (x, seite) => [x, y(x) + seite * (b + Math.sin(x * 0.5 + phase * 2 + seite) * 0.8) * Math.pow(1 - Math.pow(Math.abs(x) / (l * 1.12), 6), 0.5)];
    const streifen = rund([...xs.map((x) => rand(x, -1)), ...xs.toReversed().map((x) => rand(x, 1))]);
    f.fillStyle = '#b3241f'; f.fill(streifen); h.fillStyle = grau(120); h.fill(streifen);
    f.save(); f.clip(streifen); h.save(); h.clip(streifen);
    const band = (m, w, c, v) => { for (const k of [f, h]) { k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = k === f ? c : grau(v); k.lineWidth = w; k.beginPath(); xs.forEach((x, i) => k[i ? 'lineTo' : 'moveTo'](x * 1.1, y(x) + m * b + Math.sin(x * 0.33 + m * 5 + phase) * 0.7)); k.stroke(); } };
    band(-0.1, b * 1.5, '#c5332a', 165); band(0.62, b * 0.7, '#a01c1c', 150);
    band(-0.92, b * 0.62, '#ffd9b8', 185); band(-0.92, b * 0.34, '#ffe9d0', 200);
    band(0.24, b * 0.36, '#f8b795', 188); band(0.24, b * 0.2, '#ffd9bd', 196); band(0.98, b * 0.22, '#f3a98a', 160);
    // Quer gewellt, wie in der Pfanne.
    for (let x = -l; x < l; x += 1) { const v = Math.sin(x * 0.55 + phase) * 0.5; h.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.55})` : `rgba(0,0,0,${-v * 0.6})`; h.fillRect(x, -b * 2, 1.05, b * 4); }
    f.restore(); h.restore();
  },
  basil(f, h, rnd) {
    const l = 21 + rnd() * 4, b = 12 + rnd() * 2;
    const blatt = rund([[-l, 0], [-l * 0.72, -b * 0.75], [-l * 0.2, -b], [l * 0.4, -b * 0.8], [l * 0.86, -b * 0.3], [l * 1.04, 0], [l * 0.86, b * 0.3], [l * 0.4, b * 0.8], [-l * 0.2, b], [-l * 0.72, b * 0.75]]);
    const g = f.createLinearGradient(0, -b, 0, b); g.addColorStop(0, '#5cc03f'); g.addColorStop(0.48, '#38a02d'); g.addColorStop(0.52, '#2c8c28'); g.addColorStop(1, '#1f7020'); f.fillStyle = g; f.fill(blatt);
    // Jede Hälfte wölbt sich.
    h.fillStyle = grau(90); h.fill(blatt); h.save(); h.clip(blatt);
    for (const s of [-1, 1]) { const w = h.createRadialGradient(0, s * b * 0.52, 1, 0, s * b * 0.52, b * 1.5); w.addColorStop(0, grau(255)); w.addColorStop(0.45, grau(210)); w.addColorStop(1, grau(80)); h.fillStyle = w; h.fillRect(-l * 1.1, s > 0 ? 0 : -b * 1.1, l * 2.2, b * 1.1); }
    h.strokeStyle = 'rgba(0,0,0,.4)'; h.lineWidth = 1.1; h.beginPath(); for (const x of [-10, -2, 6]) for (const s of [-1, 1]) { h.moveTo(x, 0); h.quadraticCurveTo(x + 5, s * 4, x + 9, s * 10); } h.stroke(); h.restore();
    f.strokeStyle = '#a5e07c'; f.lineCap = 'round'; f.lineWidth = 1.2; f.beginPath(); f.moveTo(-l - 5, 0.4); f.lineTo(l * 0.9, 0); f.stroke();
    f.strokeStyle = 'rgba(170,230,130,.5)'; f.lineWidth = 0.6; f.beginPath(); for (const x of [-10, -2, 6]) for (const s of [-1, 1]) { f.moveTo(x, 0); f.quadraticCurveTo(x + 5, s * 4, x + 8, s * 8); } f.stroke();
  },
  rocket(f, h, rnd) {
    const l = 27 + rnd() * 5, bogen = (rnd() - 0.5) * 9, m = (x) => Math.sin(((x + l) / (2 * l)) * Math.PI) * bogen;
    // Schmal mit tiefen Zacken und runder Spitze.
    const breit = [[-1, 0.9], [-0.55, 1.1], [-0.42, 6.4], [-0.33, 2.4], [-0.12, 2.9], [0.02, 9], [0.12, 3.4], [0.28, 4.6], [0.44, 9], [0.72, 8.4], [0.93, 4.4]];
    const blatt = new Path2D();
    const rand = (s) => breit.map(([x, b], i) => [x * l - (b > 5 && i < 7 ? 3 : 0), m(x * l) + s * b]);
    const [o, u] = [rand(-1), rand(1).toReversed()];
    o.forEach(([x, y], i) => blatt[i ? 'lineTo' : 'moveTo'](x, y)); blatt.quadraticCurveTo(l * 1.06, m(l), ...u[0]); u.forEach((p) => blatt.lineTo(...p)); blatt.closePath();
    const g = f.createLinearGradient(-l, 0, l, 0); g.addColorStop(0, '#a9cf58'); g.addColorStop(0.4, '#6d9f35'); g.addColorStop(1, '#4a7a26');
    for (const [k, c, w] of [[f, g, 1.6], [h, grau(130), 1.2]]) { k.lineJoin = 'round'; k.fillStyle = k.strokeStyle = c; k.lineWidth = w; k.fill(blatt); k.stroke(blatt); }
    const linie = (k, c, w) => { k.strokeStyle = c; k.lineWidth = w; k.lineCap = 'round'; k.beginPath(); for (let x = -l * 1.08; x <= l * 0.86; x += 3) k[x === -l * 1.08 ? 'moveTo' : 'lineTo'](x, m(x)); k.stroke(); };
    linie(h, grau(172), 2.8); linie(f, '#b9dc7e', 1);
  },
  parmesan(f, h, rnd) {
    // Dünn gehobelt: kantig gebrochen, leicht gewellt.
    const l = 15 + rnd() * 7, b = 6 + rnd() * 3.5, z = () => (rnd() - 0.5) * 3.4;
    const span = new Path2D();
    [[-l, -b * 0.5], [-l * 0.55, -b], [-l * 0.1, -b * 0.8], [l * 0.35, -b * 1.05], [l * 0.9, -b * 0.55], [l, b * 0.25], [l * 0.55, b * 0.7], [l * 0.2, b * 1.05], [-l * 0.3, b * 0.75], [-l * 0.8, b * 0.95]].forEach(([px, py], i) => span[i ? 'lineTo' : 'moveTo'](px + z(), py + z()));
    span.closePath();
    const g = f.createLinearGradient(-l, -b, l, b); g.addColorStop(0, '#fff2c2'); g.addColorStop(0.5, '#ffe6a4'); g.addColorStop(1, '#f7d37e');
    const w = h.createLinearGradient(-l, 0, l, 0); [[0, 190], [0.22, 120], [0.5, 175], [0.78, 115], [1, 200]].forEach(([p, v]) => w.addColorStop(p, grau(v)));
    for (const [k, c] of [[f, g], [h, w]]) { k.lineJoin = 'round'; k.lineWidth = 1.2; k.fillStyle = k.strokeStyle = c; k.fill(span); k.stroke(span); }
    f.save(); f.clip(span); f.strokeStyle = 'rgba(222,170,76,.4)'; f.lineWidth = 0.6; f.beginPath(); for (let k = -4; k < 5; k++) { f.moveTo(k * 4.7 + z(), -b * 1.4); f.lineTo(k * 4.7 + 2 + z(), b * 1.4); } f.stroke(); f.restore();
  },
};
/** Plätze je Portion: ein Dreieck außen, dazu ein Platz innen. So liegt jeder Belag gleichmäßig. */
const AUSSEN = [0, 60, 30, 90, 15, 75, 45, 105];
const INNEN = [200, 20, 290, 110, 155, 335, 245, 65];
export function lege(belag) {
  const stuecke = [];
  let nr = 0;
  belag.forEach((kind, portion) => {
    if (kind === 'cheese') return;
    const rnd = zufall(portion * 31 + 17);
    const k = nr++;
    const spaet = k >= 4;
    const plaetze = [0, 120, 240].map((d) => [AUSSEN[k] + d - 12, spaet ? 72 : 93]).concat([[INNEN[k], spaet ? 58 : 38]]);
    if (kind === 'bacon') {
      for (const [w, q] of plaetze) for (const d of [0, 180]) {
        const a = ((w + d * 0) * Math.PI) / 180, e = ((d + w + 90 + rnd() * 30) * Math.PI) / 180, v = 9 + rnd() * 3;
        stuecke.push({ kind, portion, x: Math.cos(a) * q + Math.cos(e) * v, y: Math.sin(a) * q + Math.sin(e) * v, dreh: a + (rnd() - 0.5) * 1.3, gross: 1 + rnd() * 0.12, art: Math.floor(rnd() * 3) });
      }
      return;
    }
    for (const [w, q] of plaetze) {
      const a = ((w + (rnd() - 0.5) * 9) * Math.PI) / 180, v = q + (rnd() - 0.5) * 7;
      stuecke.push({ kind, portion, x: Math.cos(a) * v, y: Math.sin(a) * v, dreh: kind === 'mushroom' ? a + Math.PI / 2 + (rnd() - 0.5) * 1.6 : rnd() * 6.3, gross: 1.2 + rnd() * 0.12, art: Math.floor(rnd() * 3) });
    }
  });
  return stuecke;
}

/** Geriebener Käse: kurze gebogene Späne. */
export function spaene(portion) {
  const rnd = zufall(portion * 53 + 5);
  return Array.from({ length: 120 }, (_, i) => {
    const a = (i * 137.5 + portion * 40) * (Math.PI / 180), q = Math.sqrt((i + 0.5) / 120) * 111 + (rnd() - 0.5) * 9;
    return { x: Math.cos(a) * q, y: Math.sin(a) * q, dreh: rnd() * 6.3, lang: 5 + rnd() * 5, bogen: (rnd() - 0.5) * 7, ton: rnd() };
  });
}
function maleSpan(f, h, { x, y, dreh, lang, bogen, ton }) {
  for (const c of [f, h]) {
    c.save(); c.translate(x, y); c.rotate(dreh); c.lineCap = 'round';
    const zug = (w, farbe) => { c.strokeStyle = farbe; c.lineWidth = w; c.beginPath(); c.moveTo(-lang, 0); c.quadraticCurveTo(0, bogen, lang, 0); c.stroke(); };
    if (c === f) { zug(4, ton > 0.5 ? '#f7cf62' : '#f3c14c'); zug(2.8, ton > 0.5 ? '#ffeba6' : '#ffe08a'); }
    else { zug(4.2, grau(60)); zug(2.6, grau(92)); }
    c.restore();
  }
}

/** Farbe und Höhe aller aufliegenden Stücke. */
function belagSchicht(n, stuecke, spaeneUnten, spaeneOben) {
  const s = n / FELD;
  const [cf, ch] = [flaeche(n), flaeche(n)];
  const [f, h] = [cf, ch].map((c) => c.getContext('2d', { willReadFrequently: true }));
  for (const c of [f, h]) { c.scale(s, s); c.translate(FELD / 2, FELD / 2); }
  for (const p of spaeneUnten) maleSpan(f, h, p);
  for (const { kind, x, y, dreh, gross, art } of stuecke) {
    for (const c of [f, h]) { c.save(); c.translate(x, y); c.rotate(dreh); c.scale(gross, gross); }
    MALE[kind](f, h, zufall(art * 7 + 3 + kind.length));
    f.restore(); h.restore();
  }
  for (const p of spaeneOben) maleSpan(f, h, p);
  return [f, h].map((c) => c.getImageData(0, 0, n, n).data);
}

/** Extras liegen locker obenauf, jedes auf eigenen Plätzen. */
export function legeExtras(extras) {
  const stuecke = [];
  extras.forEach((kind, nr) => {
    const rnd = zufall(nr * 11 + kind.length * 5 + 2), zahl = { basil: 7, rocket: 11, parmesan: 13 }[kind];
    for (let i = 0; i < zahl; i++) {
      const a = i * 2.39996 + nr * 1.1 + 0.5, q = Math.sqrt((i + 0.35) / zahl) * 98;
      stuecke.push({ kind, x: Math.cos(a) * q, y: Math.sin(a) * q, dreh: rnd() * 6.3, gross: 0.92 + rnd() * 0.2, art: i });
    }
  });
  return stuecke;
}

/** Stücke ohne Pizza darunter, für Schalen und fliegende Portionen. */
export function maleHaufen(stuecke, spaeneOben, n) {
  const [f, h] = belagSchicht(n, stuecke, [], spaeneOben), s = n / FELD, N = n * n;
  const H = new Float32Array(N), bild = new ImageData(n, n), o = bild.data;
  for (let i = 0; i < N; i++) H[i] = (h[i * 4] / 255) * HOCH * (f[i * 4 + 3] / 255);
  const W = wisch(H, n, 3.5 * s), G = wisch(H, n, 1), st = Math.max(1, Math.round(s * 0.5));
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const i = j * n + k, a = i * 4;
    const nx = (G[i - Math.min(k, st)] - G[i + Math.min(n - 1 - k, st)]) * 0.3 * s / st, ny = (G[Math.max(0, j - st) * n + k] - G[Math.min(n - 1, j + st) * n + k]) * 0.3 * s / st;
    const len = 1 / Math.sqrt(nx * nx + ny * ny + 1), licht = Math.max(0, (-0.42 * nx - 0.56 * ny + 0.71) * len), sp = Math.max(0, (-0.227 * nx - 0.303 * ny + 0.925) * len);
    const mulde = Math.min(0.35, Math.max(0, (W[Math.max(0, j - Math.round(2 * s)) * n + Math.max(0, k - Math.round(1.5 * s))] - H[i]) * 0.07));
    const hell = (0.6 + 0.565 * licht) * (1 - mulde), gl = Math.pow(sp, 36) * 75;
    const warm = Math.min(1, hell);
    o[a] = f[a] * hell + gl; o[a + 1] = f[a + 1] * hell * (0.72 + 0.28 * warm) + gl; o[a + 2] = f[a + 2] * hell * (0.45 + 0.55 * warm) + gl * 0.85; o[a + 3] = f[a + 3];
  }
  const c = flaeche(n); c.getContext('2d').putImageData(bild, 0, 0); return c;
}

// ---------- Bild ----------
/** Wie viel Käse liegen bleibt: Schwelle, Dicke, und wie sehr Zutaten herausragen. */
const DECKE = [null, { ab: 0.505, dick: 2.4, ragt: 0.12, sicht: 0.2 }, { ab: 0.37, dick: 3.4, ragt: 0.092, sicht: 0.36 }, { ab: 0.265, dick: 4.4, ragt: 0.09, sicht: 0.55 }, { ab: 0.235, dick: 5, ragt: 0.082, sicht: 0.5 }];

/**
 * @param n Breite der quadratischen Fläche in Bildpunkten
 * @returns Zeichenfläche mit der fertigen Pizza
 */
export function malePizza(belag, stufe, n = 600, { extras = [], schnitte = [] } = {}) {
  const s = n / FELD, N = n * n;
  const F = felder(n), st = STUFE[stufe];
  const roh = stufe === 'raw';
  const kaese = belag.filter((k) => k === 'cheese').length;
  const stuecke = lege(belag);
  let unten = [], oben = [];
  if (roh) belag.forEach((k, i) => { if (k === 'cheese') spaene(i).forEach((p, j) => (j % 5 < 2 ? oben : unten).push(p)); });
  const [bf, bh] = belagSchicht(n, stuecke, unten, oben);
  const decke = roh ? null : DECKE[Math.min(4, kaese)];
  const [sr, sg, sb] = hex(st.sauce), [tr, tg, tb] = hex(st.tief);

  // Extras kommen nach dem Backen, deshalb eigene Schicht über dem Käse.
  const ex = extras.length ? belagSchicht(n, legeExtras(extras), [], []) : null;
  // Abstand zum nächsten Schnitt
  const richtung = schnitte.map((w) => [Math.cos((w * Math.PI) / 180), Math.sin((w * Math.PI) / 180)]);
  const spalt = (i) => { const x = (i % n + 0.5) / s - FELD / 2, y = (Math.floor(i / n) + 0.5) / s - FELD / 2; let d = 99; for (const [c, q] of richtung) d = Math.min(d, Math.abs(x * c + y * q)); return d + (F.mittel[i] - 0.5) * 0.9; };
  const offen = richtung.length ? new Float32Array(N) : null;
  // 1. Höhen
  const H = new Float32Array(N), kd = new Float32Array(N), auf = new Float32Array(N);
  for (let i = 0; i < N; i++) if (bf[i * 4 + 3] > 8) auf[i] = (bh[i * 4] / 255) * HOCH * (bf[i * 4 + 3] / 255);
  const aufWeich = wisch(auf, n, 1.1 * s), aufBreit = decke ? wisch(auf, n, 2.6 * s) : aufWeich;
  for (let i = 0; i < N; i++) {
    const w = F.weg[i];
    if (w > RAND) continue;
    const t = F.quer[i];
    let hoehe;
    if (t > 0) {
      const p = Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 2.5));
      hoehe = 15 * Math.sqrt(p) * (0.9 + F.grob[i] * 0.2) + F.mittel[i] * 1.6 * p + F.fein[i] * 0.16;
    } else hoehe = F.mittel[i] * 1.3 + F.strich[i] * 0.42 + F.fein[i] * 0.16;
    let hier = hoehe + aufWeich[i] * 0.45 + auf[i] * 0.55;
    if (decke) {
      const kante = weich(SAUCE + 3, SAUCE - 11, F.rand[i]);
      const v = (F.lauf[i] - decke.ab) * 3 * kante - (1 - kante) * 0.9 - aufBreit[i] * decke.ragt * (weich(0.3, 0.72, F.blase[i]) * 1.3 + F.mittel[i] * 0.9);
      if (v > 0) {
        // Vorne rund wie ein Tropfen, dahinter eben.
        const q = 1 - Math.min(1, v / 0.42), d = Math.sqrt(1 - q * q);
        kd[i] = d;
        const blase = weich(0.55, 0.8, F.blase[i]);
        hier = Math.max(hoehe + aufWeich[i] * 0.3, hoehe + aufBreit[i] * 0.8) + d * decke.dick + (blase * 1.3 + F.mittel[i] * 1.5 + F.fein[i] * 0.12) * d;
      }
    }
    if (offen) { offen[i] = spalt(i); hier *= 0.35 + 0.65 * weich(0.6, 4.4, offen[i]); }
    if (ex && ex[0][i * 4 + 3] > 8) hier += (ex[1][i * 4] / 255) * HOCH * 1.15 * (ex[0][i * 4 + 3] / 255);
    H[i] = hier;
  }

  // 2. Licht und Farbe
  const weit = wisch(H, n, 3.4 * s);
  const bild = new ImageData(n, n), o = bild.data;
  const schritt = Math.max(1, Math.round(s * 0.5)), dx = Math.round(2.2 * s), dy = Math.round(3 * s);
  const steil = 0.3 / schritt * s;
  for (let j = 2; j < n - 2; j++) for (let k = 2; k < n - 2; k++) {
    const i = j * n + k;
    const w = F.weg[i];
    if (w > RAND + 1) continue;
    const a4 = i * 4;
    const links = H[i - (k >= schritt ? schritt : 0)], rechts = H[i + (k < n - schritt ? schritt : 0)];
    const hoch = H[j >= schritt ? i - schritt * n : i], tief = H[j < n - schritt ? i + schritt * n : i];
    const nx = (links - rechts) * steil, ny = (hoch - tief) * steil;
    const len = 1 / Math.sqrt(nx * nx + ny * ny + 1);
    // Licht von links oben: (-0.42, -0.56, 0.71)
    const licht = (-0.42 * nx - 0.56 * ny + 0.71) * len;
    // Glanz mit Blick von oben: Halbvektor (-0.227, -0.303, 0.925)
    const spitze = Math.max(0, (-0.227 * nx - 0.303 * ny + 0.925) * len);
    const s2 = spitze * spitze, s8 = s2 * s2 * s2 * s2, s32 = s8 * s8 * s8 * s8;
    let r, g, b, glanz, matt = 1;
    const t = F.quer[i];
    const blase = F.blase[i];
    // Boden
    if (t > 0) {
      const p = Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 2.5));
      let e = st.teig * (0.55 + p * 0.55) + (F.grob[i] - 0.5) * 0.2 * (0.25 + st.teig) + (F.fein[i] - 0.5) * 0.06;
      e += (weich(0.46, 0.84, blase) * 0.62 + weich(0.7, 0.86, blase) * 0.5) * st.flecken * (0.3 + p * 0.7);
      if (!roh) e += weich(0.16, 0, t) * 0.1;
      const q = Math.min(255, Math.max(0, Math.round(e * 255))) * 3;
      r = TEIG[q]; g = TEIG[q + 1]; b = TEIG[q + 2];
      glanz = roh ? 0.1 : 0.2 * st.glanz;
      const naht = weich(0.1, 0, t) * 0.55;
      r += (tr - r) * naht; g += (tg - g) * naht; b += (tb - b) * naht;
    } else {
      const m = Math.min(1, F.mittel[i] * 0.55 + F.fein[i] * 0.45 + weich(-0.12, 0, t) * 0.45);
      r = sr + (tr - sr) * m; g = sg + (tg - sg) * m; b = sb + (tb - sb) * m;
      const faser = weich(0.62, 0.8, F.fein[i]) * 0.4; r += (255 - r) * faser * 0.4; g += (120 - g) * faser; b += (60 - b) * faser;
      glanz = st.glanz;
    }
    // Belag
    const da = bf[a4 + 3] / 255;
    if (da > 0.02) {
      let [fr, fg, fb] = [bf[a4], bf[a4 + 1], bf[a4 + 2]];
      if (!roh) {
        // Gebacken: wärmer, an den Kanten dunkel.
        const kante = Math.max(0, 1 - auf[i] / 4.6) * 0.75 + weich(0.42, 0.72, F.blase[i]) * 0.55 + 0.26;
        const e = stufe === 'burnt' ? 0.86 : Math.min(0.9, st.teig * kante * 1.7);
        fr += (128 - fr) * e; fg += (52 - fg) * e; fb += (14 - fb) * e;
        const warm = st.teig * 0.8; fb *= 1 - warm; fg *= 1 - warm * 0.24;
        if (stufe === 'burnt') { fr *= 0.36; fg *= 0.4; fb *= 0.5; }
      }
      r += (fr - r) * da; g += (fg - g) * da; b += (fb - b) * da;
      glanz += ((roh ? 0.42 : 0.5 * st.glanz + 0.12) - glanz) * da;
    }
    // Käse
    const d = kd[i];
    if (d > 0) {
      const deckt = weich(0, 0.3, d) * (0.66 + 0.34 * weich(0.3, 0.95, d)) * (1 - decke.sicht * da * weich(0.8, 0.25, F.mittel[i]) * weich(1, 5, auf[i]));
      let e = st.kaese + (1 - weich(0.2, 0.95, d)) * 0.3 + (F.mittel[i] - 0.5) * 0.2;
      const kuppe = (weich(0.52, 0.86, blase) * 0.75 + weich(0.68, 0.8, blase) * 0.45) * weich(0.6, 1, d);
      e += kuppe * st.blasen * (0.7 + F.fein[i] * 0.6);
      const q = Math.min(255, Math.max(0, Math.round(e * 255))) * 3;
      r += (KAESE[q] - r) * deckt; g += (KAESE[q + 1] - g) * deckt; b += (KAESE[q + 2] - b) * deckt;
      glanz += ((0.5 * st.glanz + 0.2) * (1 - kuppe * 0.6) - glanz) * deckt;
      // Fettaugen: kleine, orange glänzende Tropfen.
      const fett = weich(0.7, 0.78, F.fett[i]) * weich(0.7, 1, d) * (stufe === 'burnt' ? 0 : 0.6);
      r += (244 - r) * fett; g += (128 - g) * fett; b += (24 - b) * fett; glanz += fett * 0.5;
      matt = 1 - deckt * 0.34;
    }
    let voll = 1;
    if (offen && offen[i] < 4) {
      // An der Schnittkante sieht man in den hellen Teig.
      const an = weich(3, 1.4, offen[i]) * (t > 0 ? 0.85 : 0.5);
      r += (250 - r) * an; g += ((t > 0 ? 218 : 176) - g) * an; b += ((t > 0 ? 150 : 84) - b) * an;
      voll = weich(0.9, 1.7, offen[i]);
    }
    const ea = ex ? ex[0][a4 + 3] / 255 : 0;
    if (ea > 0.02 && voll > 0) {
      r += (ex[0][a4] - r) * ea; g += (ex[0][a4 + 1] - g) * ea; b += (ex[0][a4 + 2] - b) * ea;
      glanz += (0.34 - glanz) * ea; matt += (1 - matt) * ea;
    }
    // Schatten: liegt links oben etwas Höheres?
    const y0 = j - dy, x0 = k - dx;
    const davor = y0 >= 0 && x0 >= 0 ? weit[y0 * n + x0] : 0;
    const schatten = Math.min(0.5, Math.max(0, (davor - H[i]) * 0.056));
    const mulde = Math.min(0.3, Math.max(0, (weit[i] - H[i]) * 0.09));
    let hell = 0.6 + 0.565 * Math.max(0, licht);
    hell = 1 + (hell - 1) * (0.55 + 0.45 * matt);
    hell *= (1 - schatten) * (1 - mulde);
    // Dunkles wird wärmer statt grau.
    const warm = Math.min(1, hell);
    const kalt = schatten + mulde;
    const gl = (s32 * s8 * 0.85 + s8 * 0.1) * glanz * 255 * (1 - schatten * 1.6);
    o[a4] = r * hell * (1 + kalt * 0.15) + gl;
    o[a4 + 1] = g * hell * (0.72 + 0.28 * warm) + gl * 0.96;
    o[a4 + 2] = b * hell * (0.45 + 0.55 * warm) + gl * 0.84;
    o[a4 + 3] = 255 * voll * Math.min(1, Math.max(0, (RAND + 0.5 - w) * s));
  }
  const c = flaeche(n);
  c.getContext('2d').putImageData(bild, 0, 0);
  return c;
}
