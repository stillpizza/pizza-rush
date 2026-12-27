// Wegwerf-Code für /varianten: zeichnet Pizza und geschnittene Zutaten als SVG-Text.
export const STUFEN = ['raw', 'light', 'classic', 'crisp'];
export const ZUTATEN = ['mushroom', 'tomato', 'cheese', 'bacon'];

export function zufall(seed) {
  let s = (seed * 2654435761) % 2147483647 || 1;
  s = Math.abs(s) || 1;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) next();
  return next;
}
const n = (v) => Math.round(v * 100) / 100;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const misch = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
/** Wie stark die Zutat gebräunt ist. */
const BRAUN = { raw: 0, light: 0.08, classic: 0.24, crisp: 0.5 };
const back = (farbe, stufe, ziel = '#5a2410', mal = 1) => misch(farbe, ziel, BRAUN[stufe] * mal);

/** Runde Form mit leicht unregelmäßigem Rand. */
export function klecks(r, rnd, wackel = 0.06, punkte = 12) {
  const p = Array.from({ length: punkte }, (_, i) => {
    const a = (i / punkte) * Math.PI * 2;
    const q = r * (1 - wackel + rnd() * wackel * 2);
    return [Math.cos(a) * q, Math.sin(a) * q];
  });
  const mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = mitte(p.at(-1), p[0]);
  return `M${n(s[0])} ${n(s[1])}` + p.map((q, i) => {
    const m = mitte(q, p[(i + 1) % punkte]);
    return `Q${n(q[0])} ${n(q[1])} ${n(m[0])} ${n(m[1])}`;
  }).join('') + 'Z';
}

// ---------- Zutaten, Mitte bei 0, Radius etwa 20 ----------

function tomate(stufe, seed) {
  const rnd = zufall(seed + 11);
  const f = (c, mal) => back(c, stufe, '#5a1508', mal);
  const kammern = 5 + (seed % 2);
  let innen = '';
  for (let i = 0; i < kammern; i++) {
    const w = 360 / kammern;
    const breit = (w * Math.PI) / 360 - 0.17;
    const punkt = (a, r) => `${n(Math.sin(a) * r)} ${n(-Math.cos(a) * r)}`;
    const [i1, i2, a1, a2] = [punkt(-breit * 0.55, 6), punkt(breit * 0.55, 6), punkt(-breit, 14.2), punkt(breit, 14.2)];
    let kerne = '';
    for (const [x, y, d] of [[-2.2, -11.6, -14], [2.3, -11.9, 13], [0.1, -8.6, 0]]) {
      const [kx, ky] = [x + rnd() * 1 - 0.5, y + rnd() * 1 - 0.5];
      kerne += `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="1.05" ry="1.85" transform="rotate(${d} ${n(kx)} ${n(ky)})" fill="${f('#ffe7a8', 0.35)}"/>`;
    }
    innen += `<g transform="rotate(${n(i * w + rnd() * 8)})"><path d="M${i1}Q0 -4.6 ${i2}L${a2}Q0 -17.6 ${a1}Z" fill="${f('#d92c17')}" stroke="${f('#d92c17')}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${i1}Q0 -4.6 ${i2}L${a2}Q0 -17.4 ${a1}Z" fill="${f('#ff8a4c', 0.7)}" stroke="${f('#ff8a4c', 0.7)}" stroke-width="1" stroke-linejoin="round"/>${kerne}</g>`;
  }
  const rand = klecks(19.6, rnd, 0.025, 10);
  return {
    schatten: `<path d="${rand}"/>`,
    bild: `<path d="${rand}" fill="${f('#b81710')}"/><path d="${klecks(17.9, rnd, 0.02, 10)}" fill="${f('#f4553a')}"/><circle r="16.6" fill="${f('#fb6f4e')}" opacity=".55"/>${innen}<circle r="4.2" fill="${f('#ff9277')}"/><circle r="2" fill="${f('#ffc0a6')}" opacity=".7"/>`,
    glanz: `<path d="M-13.5 -7.5A15.5 15.5 0 0 1 -3 -15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><circle cx="1.8" cy="-15" r="1.4" fill="#fff" opacity=".45"/>`,
  };
}

function pilz(stufe, seed) {
  const f = (c, mal) => back(c, stufe, '#a8621c', mal ?? 1.25);
  const rnd = zufall(seed + 31);
  const h = 1 + rnd() * 0.12;
  const s = rnd() * 3 - 1.5;
  const form = `M-19.5 3C-21 -11 -10 ${n(-18 * h)} 0 ${n(-18 * h)}C10 ${n(-18 * h)} 21 -11 19.5 3C18.6 9 10.5 8.4 7 5C6 9 ${n(6.2 + s)} 13 ${n(7.6 + s)} 16.4C6 20.4 -6 20.4 ${n(-7.6 + s)} 16.4C-6.2 13 -6 9 -7 5C-10.5 8.4 -18.6 9 -19.5 3Z`;
  return {
    schatten: `<path d="${form}"/>`,
    bild: `<path d="${form}" fill="${f('#8f5b30')}" stroke="${f('#8f5b30')}" stroke-width="2.2" stroke-linejoin="round"/>
<path d="${form}" fill="${f('#fbeed6')}"/>
<path d="M-18.4 3C-19.6 -10 -9.6 ${n(-16.7 * h)} 0 ${n(-16.7 * h)}C9.6 ${n(-16.7 * h)} 19.6 -10 18.4 3" fill="none" stroke="${f('#c99560')}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-15.4 4.2C-15 -2.4 -9.4 -5.6 -5.6 -3.2C-4.6 -0.6 -5.4 2.4 -7.4 4C-10 6.4 -14.6 6.6 -15.4 4.2Z" fill="${f('#9a6b45')}"/>
<path d="M15.4 4.2C15 -2.4 9.4 -5.6 5.6 -3.2C4.6 -0.6 5.4 2.4 7.4 4C10 6.4 14.6 6.6 15.4 4.2Z" fill="${f('#9a6b45')}"/>
<path d="M-13 3.6L-9.4 -2.4M-10.4 4.4L-7.2 -2.4M13 3.6L9.4 -2.4M10.4 4.4L7.2 -2.4" stroke="${f('#6e4526')}" stroke-width="1" stroke-linecap="round" opacity=".7"/>
<path d="M${n(-3.4 + s)} 16C-3 8 -2.6 -2 -2.2 -8M${n(3.2 + s)} 16C3 8 2.6 -2 2.2 -8" stroke="${f('#dcc19a')}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`,
    glanz: `<path d="M-11 -9.4Q-7 -13.6 -1 -14" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`,
  };
}

/** Ein Speckwürfel, Kante etwa 20. Die Seite unten gibt ihm Höhe. */
function speck(stufe, seed, winkel) {
  const f = (c, mal = 1.1) => back(c, stufe, '#4a1408', mal);
  const rnd = zufall(seed + 53);
  const [w, h] = [18 + rnd() * 6, 15 + rnd() * 4];
  const streifen = h * (0.24 + rnd() * 0.3);
  const dick = h * (0.24 + rnd() * 0.14);
  const deckel = (farbe, y = 0) => `<g transform="translate(0 ${y}) rotate(${n(winkel)})"><rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="3.6" fill="${farbe}"/>`;
  const fett = (farbe) => `<path d="M${n(-w / 2)} ${n(-h / 2 + streifen)}q${n(w / 4)} -2 ${n(w / 2)} 0t${n(w / 2)} 0v${n(dick)}q${n(-w / 4)} 2 ${n(-w / 2)} 0t${n(-w / 2)} 0Z" fill="${farbe}"/>`;
  return {
    schatten: `${deckel('#000', 5)}</g>`,
    bild: `${deckel(f('#6f1310'), 5)}${fett(f('#c98a64'))}</g>${deckel(f('#8c1c17'), 2.5)}${fett(f('#d99b74'))}</g>${deckel(f('#d63f35'))}<rect x="${n(-w / 2)}" y="${n(h / 2 - 5)}" width="${n(w)}" height="5" rx="2.5" fill="${f('#b52a25')}"/>${fett(f('#ffe3c9', 0.75))}<path d="M${n(-w / 2 + 3)} ${n(-h / 2 + 2.2)}H${n(w / 2 - 5)}" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".5"/></g>`,
    glanz: '',
  };
}

const ZEICHNE = { tomato: tomate, mushroom: pilz, bacon: speck };

/** Ein Stück an seinem Platz. Licht und Schatten drehen sich nicht mit. */
export function stueck(kind, stufe, { x, y, dreh, gross, seed }, i = -1) {
  const { schatten, bild, glanz } = ZEICHNE[kind](stufe, seed, dreh);
  const d = kind === 'bacon' ? 0 : n(dreh);
  const matt = stufe === 'crisp' ? 0.5 : stufe === 'classic' ? 0.8 : 1;
  const kipp = kind === 'mushroom' ? d : 0;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(gross)})"><g ${i >= 0 ? `class="fall" style="animation-delay:${i * 22}ms"` : ''}><g opacity=".3" transform="translate(1.6 3.4) rotate(${d})" fill="#3a0a02">${schatten}</g><g transform="rotate(${d})">${bild}</g><g opacity="${matt}" transform="rotate(${kipp})">${glanz}</g></g></g>`;
}

// ---------- Käse ----------

const KAESE = ['#ffdc66', '#ffe68a', '#ffcf4a', '#fff0a8'];
/** Geriebener Käse, roh. */
export function raspel(punkte, mal = 1, ab = -1) {
  return `<g fill="none" stroke-linecap="round">` + punkte.map(({ x, y, dreh, seed }, i) => {
    const rnd = zufall(seed + 71);
    const l = (8 + rnd() * 6) * mal;
    const b = (rnd() * 8 - 4) * mal;
    const weg = `M${n(-l)} 0Q0 ${n(b)} ${n(l)} ${n(rnd() * 3 - 1.5)}`;
    const farbe = KAESE[Math.floor(rnd() * 4)];
    const an = ab >= 0 ? `class="fall" style="animation-delay:${Math.floor(i * ab)}ms"` : '';
    return `<g transform="translate(${n(x)} ${n(y)})"><g ${an}><path transform="translate(.8 2) rotate(${n(dreh)})" d="${weg}" stroke="#7a2a05" stroke-width="${n(4.4 * mal)}" opacity=".35"/><g transform="rotate(${n(dreh)})"><path d="${weg}" stroke="${misch(farbe, '#c98a14', 0.45)}" stroke-width="${n(4.8 * mal)}"/><path d="${weg}" stroke="${farbe}" stroke-width="${n(3.6 * mal)}" transform="translate(-.3 -.5)"/></g></g></g>`;
  }).join('') + '</g>';
}

const SCHMELZ = {
  light: { rand: '#eda93a', voll: '#ffe08a', hell: '#fff4c6', fleck: '#e9b04a' },
  classic: { rand: '#d98a22', voll: '#ffcf62', hell: '#ffeeb0', fleck: '#b8641c' },
  crisp: { rand: '#a65a16', voll: '#eeb047', hell: '#ffd98a', fleck: '#7a3810' },
};
/** Umriss von Tropfen, die ineinanderlaufen. Je höher die Schwelle, desto weiter innen. */
function kontur(kreise, schwelle) {
  const [S, G] = [4, 76];
  const feld = new Float32Array(G * G);
  for (const { x, y, r } of kreise) {
    const R = r * 1.75;
    const [cx, cy] = [x / S + G / 2, y / S + G / 2];
    const weit = Math.ceil(R / S) + 1;
    for (let j = Math.max(0, Math.floor(cy - weit)); j <= Math.min(G - 1, cy + weit); j++)
      for (let i = Math.max(0, Math.floor(cx - weit)); i <= Math.min(G - 1, cx + weit); i++) {
        const q = 1 - (((i - cx) * S) ** 2 + ((j - cy) * S) ** 2) / R ** 2;
        if (q > 0) feld[j * G + i] += q * q;
      }
  }
  const v = (i, j) => feld[j * G + i] - schwelle;
  const ort = new Map();
  const naechster = new Map();
  const kante = (i, j, quer) => {
    const key = (j * G + i) * 2 + (quer ? 1 : 0);
    if (!ort.has(key)) {
      const [p, q] = quer ? [v(i, j), v(i + 1, j)] : [v(i, j), v(i, j + 1)];
      const t = p / (p - q);
      ort.set(key, quer ? [(i + t - G / 2) * S, (j - G / 2) * S] : [(i - G / 2) * S, (j + t - G / 2) * S]);
    }
    return key;
  };
  for (let j = 0; j < G - 1; j++)
    for (let i = 0; i < G - 1; i++) {
      const ecken = [v(i, j) > 0, v(i + 1, j) > 0, v(i + 1, j + 1) > 0, v(i, j + 1) > 0];
      const k = [() => kante(i, j, true), () => kante(i + 1, j, false), () => kante(i, j + 1, true), () => kante(i, j, false)];
      // Innen liegt immer rechts: Wechsel von außen nach innen ist ein Ende, umgekehrt ein Anfang.
      const [an, aus] = [[], []];
      for (let e = 0; e < 4; e++) {
        const [p, q] = [ecken[e], ecken[(e + 1) % 4]];
        if (p && !q) an.push(e);
        if (!p && q) aus.push(e);
      }
      an.forEach((e) => { const ziel = aus.reduce((z, x) => ((x - e + 4) % 4 < (z - e + 4) % 4 ? x : z)); naechster.set(k[e](), k[ziel]()); });
    }
  let weg = '';
  while (naechster.size) {
    const [start] = naechster.keys();
    const punkte = [];
    let jetzt = start;
    while (naechster.has(jetzt)) { punkte.push(ort.get(jetzt)); const z = naechster.get(jetzt); naechster.delete(jetzt); jetzt = z; }
    if (punkte.length < 4) continue;
    const m = (p, q) => `${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`;
    weg += `M${m(punkte.at(-1), punkte[0])}` + punkte.map((p, i) => `Q${n(p[0])} ${n(p[1])} ${m(p, punkte[(i + 1) % punkte.length])}`).join('') + 'Z';
  }
  return weg;
}

/** Geschmolzener Käse: läuft zusammen, ist am Rand dünn und goldbraun, in der Mitte dick und hell. */
export function schmelz(kreise, stufe, { flecken = 0.25, seed = 1 } = {}) {
  const c = SCHMELZ[stufe];
  const rnd = zufall(seed + 91);
  const mehr = { light: 0.2, classic: 1, crisp: 2 }[stufe];
  let oben = '';
  for (const { x, y, r } of kreise) {
    if (rnd() >= flecken * mehr) continue;
    const [fx, fy, fr] = [x + (rnd() - 0.5) * r * 0.8, y + (rnd() - 0.5) * r * 0.8, Math.min(7, r * (0.3 + rnd() * 0.3))];
    oben += `<g transform="translate(${n(fx)} ${n(fy)})"><path d="${klecks(fr * 1.6, rnd, 0.2, 8)}" fill="${c.fleck}" opacity=".22"/><path d="${klecks(fr, rnd, 0.22, 8)}" fill="${c.fleck}" opacity=".42"/><path d="${klecks(fr * 0.5, rnd, 0.2, 7)}" fill="${c.fleck}" opacity=".35"/></g>`;
  }
  const rand = kontur(kreise, 0.3);
  return `<path d="${rand}" transform="translate(.9 2.6)" fill="#6a1606" opacity=".55"/><path d="${rand}" fill="${c.rand}"/><path d="${kontur(kreise, 0.42)}" fill="${c.voll}" transform="translate(-.3 -.5)"/><path d="${kontur(kreise, 0.95)}" fill="${c.hell}" opacity=".55" transform="translate(-1.2 -1.6)"/>${oben}`;
}

let clips = 0;
/** Käse, der halb über eine Zutat gelaufen ist. Sein Rand ist nur auf der Zutat zu sehen. */
export function ueberlauf({ x, y, r }, stufe, rnd, mal = 1) {
  const c = SCHMELZ[stufe];
  // Am Rand der Pizza läuft er nach innen, sonst landet er auf der Kruste.
  const w = Math.hypot(x, y) > 62 ? Math.atan2(-y, -x) + (rnd() - 0.5) * 2.6 : rnd() * Math.PI * 2;
  const kreise = [-1.1, -0.35, 0.4, 1.15].map((d) => {
    const q = r * (0.98 - 0.12 * mal + rnd() * 0.22);
    return { x: x + Math.cos(w + d * 0.62) * q, y: y + Math.sin(w + d * 0.62) * q, r: r * (0.4 + rnd() * 0.16) * mal };
  });
  const { x: tx, y: ty, r: tr } = kreise[1];
  const mehr = { light: 0.1, classic: 0.45, crisp: 0.9 }[stufe];
  const tupfen = `<g transform="translate(${n(tx)} ${n(ty)})">` + (rnd() < mehr
    ? `<path d="${klecks(tr * 0.75, rnd, 0.2, 8)}" fill="${c.fleck}" opacity=".2"/><path d="${klecks(tr * 0.45, rnd, 0.22, 8)}" fill="${c.fleck}" opacity=".4"/>`
    : `<path d="${klecks(tr * 0.5, rnd, 0.15, 8)}" transform="translate(-1.5 -2) rotate(-25) scale(1.5 .8)" fill="#fffbe2" opacity=".6"/>`) + '</g>';
  const id = `u${clips++}`;
  const weg = kontur(kreise, 0.3);
  return `<clipPath id="${id}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 1.02)}"/></clipPath><g clip-path="url(#${id})"><path d="${weg}" transform="translate(.8 3)" fill="#4a0e04" opacity=".5"/><path d="${weg}" fill="${c.rand}" stroke="${c.rand}" stroke-width="3.4"/><path d="${weg}" fill="${c.voll}" stroke="${c.voll}" stroke-width="1.2"/></g><path d="${weg}" fill="${misch(c.voll, c.hell, 0.55)}"/>${tupfen}`;
}

// ---------- Boden ----------

const BODEN = {
  raw: { hell: '#fff3d6', mitte: '#f6dfb4', dunkel: '#d9b67c', fleck: null, sauce: '#e8432c', tief: '#c22a18', seite: '#c99f63' },
  light: { hell: '#fff0cc', mitte: '#f6d79c', dunkel: '#dba65a', fleck: '#d29a48', sauce: '#e03e27', tief: '#b32313', seite: '#c08a44' },
  classic: { hell: '#ffdc9c', mitte: '#eab564', dunkel: '#bb7429', fleck: '#97551c', sauce: '#cf321a', tief: '#94190c', seite: '#8c4e14' },
  crisp: { hell: '#eeb56c', mitte: '#c57f38', dunkel: '#7d4316', fleck: '#4d260c', sauce: '#a82815', tief: '#701308', seite: '#572c0c' },
};
export const SAUCE = 119;

/** Boden mit Sauce von oben, Radius 147. Käse gehört nicht dazu. */
export function boden(stufe, id) {
  const c = BODEN[stufe];
  const rnd = zufall(7);
  let s = `<defs><radialGradient id="${id}t" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="${c.dunkel}"/><stop offset=".86" stop-color="${c.mitte}"/><stop offset=".915" stop-color="${c.hell}"/><stop offset=".965" stop-color="${c.mitte}"/><stop offset="1" stop-color="${c.dunkel}"/></radialGradient><radialGradient id="${id}s" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="${misch(c.sauce, '#ff8a5c', 0.28)}"/><stop offset=".6" stop-color="${c.sauce}"/><stop offset="1" stop-color="${c.tief}"/></radialGradient><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#4a1d04" stop-opacity="0"/><stop offset="1" stop-color="#4a1d04" stop-opacity=".34"/></linearGradient></defs>`;
  s += `<path d="${klecks(147, rnd, 0.008, 26)}" fill="url(#${id}t)"/>`;
  if (c.fleck) {
    const zahl = { light: 9, classic: 20, crisp: 34 }[stufe];
    for (let i = 0; i < zahl; i++) {
      const a = i * 2.399 + rnd() * 0.5;
      const q = 131 + rnd() * 9;
      s += `<g transform="translate(${n(Math.cos(a) * q)} ${n(Math.sin(a) * q)}) rotate(${n((a * 180) / Math.PI + 90)}) scale(1.7 1)"><path d="${klecks(3 + rnd() * 3.4, rnd, 0.25, 8)}" fill="${c.fleck}" opacity="${n(0.3 + rnd() * 0.35)}"/></g>`;
    }
  }
  s += `<circle r="147" fill="url(#${id}l)"/>`;
  const sauce = klecks(SAUCE, rnd, 0.012, 34);
  s += `<path d="${sauce}" fill="#5a1205" opacity=".45" transform="scale(1.018)"/><path d="${sauce}" fill="url(#${id}s)"/>`;
  for (let i = 0; i < 26; i++) {
    const [a, q] = [rnd() * 6.28, Math.sqrt(rnd()) * 108];
    s += `<g transform="translate(${n(Math.cos(a) * q)} ${n(Math.sin(a) * q)}) rotate(${n(rnd() * 180)}) scale(1.8 1)"><path d="${klecks(3 + rnd() * 6, rnd, 0.2, 8)}" fill="${rnd() < 0.5 ? misch(c.sauce, '#ffb08a', 0.35) : c.tief}" opacity=".22"/></g>`;
  }
  return s;
}
export const seite = (stufe) => BODEN[stufe].seite;
