// Wegwerf-Code für /varianten: Wo die Stücke liegen und wie der Käse schmilzt. Je Variante ein Stil.
import { boden, raspel, SAUCE, schmelz, stueck, ueberlauf, zufall } from './zeichnen.js';

const NUMMER = { mushroom: 1, tomato: 2, cheese: 3, bacon: 4 };
const samen = (kind, i) => NUMMER[kind] * 1000 + i * 37;

/** Zahl Plätze, weit weg von Gleichem und nicht zu nah an Anderem. */
function streue(zahl, weit, gleich, andere, rnd, drang = 1.5) {
  const neu = [];
  for (let i = 0; i < zahl; i++) {
    let best = null;
    for (let k = 0; k < 240; k++) {
      const [a, q] = [rnd() * Math.PI * 2, Math.sqrt(rnd()) * weit];
      const p = { x: Math.cos(a) * q, y: Math.sin(a) * q };
      const zu = (all) => Math.min(400, ...all.map((o) => Math.hypot(o.x - p.x, o.y - p.y)));
      const wert = Math.min(zu([...gleich, ...neu]), zu(andere) * drang);
      if (!best || wert > best.wert) best = { ...p, wert };
    }
    neu.push({ x: best.x, y: best.y, dreh: rnd() * 360, seed: Math.floor(rnd() * 9999) });
  }
  return neu;
}
const kreis = (grad, r) => ({ x: Math.sin((grad * Math.PI) / 180) * r, y: -Math.cos((grad * Math.PI) / 180) * r });
const mitGroesse = (punkte, g, rnd) => punkte.map((p) => ({ ...p, gross: g * (0.92 + rnd() * 0.16) }));

/** Portionen in der Reihenfolge, in der sie auf die Pizza kamen, je mit laufender Nummer ihrer Sorte. */
function zaehle(belag) {
  const zahl = {};
  return belag.map((kind) => ({ kind, i: (zahl[kind] = (zahl[kind] ?? -1) + 1) }));
}
const kleckse = (mitte, rnd, zahl, weit, r) =>
  Array.from({ length: zahl }, () => ({ x: mitte.x + (rnd() - 0.5) * weit, y: mitte.y + (rnd() - 0.5) * weit, r: r * (0.7 + rnd() * 0.6) }));

// A: viele kleine Stücke, locker über alles gestreut.
function gestreut(belag, stufe, neu) {
  let [unten, oben] = ['', ''];
  const alle = [];
  const vonSorte = { mushroom: [], tomato: [], bacon: [], cheese: [] };
  zaehle(belag).forEach(({ kind, i }, nr) => {
    const rnd = zufall(samen(kind, i));
    const frisch = nr === neu;
    if (kind === 'cheese') {
      const p = streue(46, 104, vonSorte.cheese, [], rnd);
      vonSorte.cheese.push(...p);
      if (stufe === 'raw') unten += raspel(p, 0.8, frisch ? 6 : -1);
      return;
    }
    const [zahl, g] = { tomato: [9, 0.74], mushroom: [9, 0.74], bacon: [17, 0.52] }[kind];
    const p = mitGroesse(streue(zahl, 101, vonSorte[kind], alle, rnd, 1.3), g, rnd);
    vonSorte[kind].push(...p);
    alle.push(...p);
    oben += p.map((q, j) => stueck(kind, stufe, q, frisch ? j : -1)).join('');
  });
  if (stufe !== 'raw' && vonSorte.cheese.length) {
    const rnd = zufall(5);
    unten = schmelz(vonSorte.cheese.flatMap((p) => { const v = kreis(p.dreh, 6); return [{ x: p.x - v.x, y: p.y - v.y, r: 7 + rnd() * 3 }, { x: p.x + v.x, y: p.y + v.y, r: 6.5 + rnd() * 3 }]; }), stufe, { flecken: 0.09 });
  }
  return unten + oben;
}

// B: wenige große Stücke, in Ringen gelegt.
const PLAETZE = [];
for (let p = 0; p < 3; p++) PLAETZE.push([0, 1, 2, 3].map((k) => [k * 90 + p * 30, 88]).concat([0, 1].map((k) => [k * 180 + p * 60 + 15, 41])));
for (let p = 0; p < 3; p++) PLAETZE.push([0, 1, 2, 3].map((k) => [k * 90 + p * 30 + 15, 66]).concat(p === 0 ? [[0, 0]] : []));
for (let p = 0; p < 2; p++) PLAETZE.push([0, 1, 2, 3].map((k) => [k * 90 + p * 45 + 8, 98]));
function gelegt(belag, stufe, neu) {
  let [unten, oben] = ['', ''];
  let platz = 0;
  const kaese = [];
  zaehle(belag).forEach(({ kind, i }, nr) => {
    const rnd = zufall(samen(kind, i) + 5);
    const frisch = nr === neu;
    if (kind === 'cheese') {
      const orte = i % 2 === 0 ? [[0, 0], ...[0, 1, 2, 3, 4, 5].map((k) => [k * 60 + 30, 70])] : [0, 1, 2, 3, 4, 5].map((k) => [k * 60, 76]).concat([[90, 34], [270, 34]]);
      orte.forEach(([a, r], k) => {
        const m = kreis(a + i * 9, r);
        if (stufe === 'raw') {
          const p = Array.from({ length: 11 }, () => { const o = kreis(rnd() * 360, Math.sqrt(rnd()) * 21); return { x: m.x + o.x, y: m.y + o.y, dreh: rnd() * 360, seed: Math.floor(rnd() * 9999) }; });
          unten += raspel(p, 0.95, frisch ? 9 : -1);
        } else kaese.push({ ...m, r: 23 }, ...kleckse(m, rnd, 7, 44, 12));
      });
      return;
    }
    const liste = PLAETZE[platz++ % PLAETZE.length];
    const g = platz > 3 ? 0.95 : 1.2;
    liste.forEach(([a, r], k) => {
      const m = kreis(a, r);
      if (kind === 'bacon') {
        for (const [w, q] of [[0, 11.5], [120, 11.5], [240, 11.5]]) {
          const o = kreis(a + w, q);
          oben += stueck(kind, stufe, { x: m.x + o.x, y: m.y + o.y, dreh: a, gross: 0.84, seed: Math.floor(rnd() * 9999) }, frisch ? k * 2 : -1);
        }
      } else oben += stueck(kind, stufe, { ...m, dreh: a, gross: g, seed: Math.floor(rnd() * 9999) }, frisch ? k * 2 : -1);
    });
  });
  if (kaese.length) unten = schmelz(kaese, stufe, { flecken: 0.16 });
  return unten + oben;
}

// C: Käse als geschlossene Decke, alles liegt dicht darin und ist halb überbacken.
function ueberbacken(belag, stufe, neu) {
  const portionen = zaehle(belag);
  const kaese = belag.filter((kind) => kind === 'cheese').length;
  const alle = [];
  const vonSorte = { mushroom: [], tomato: [], bacon: [] };
  let [unten, mitte, oben] = ['', '', ''];
  // Käse, der über die Zutaten gelaufen ist.
  const lauf = zufall(3);
  const laeuft = (kind, p) => stufe !== 'raw' && kaese && lauf() < (kind === 'bacon' ? 0.35 : 0.62 + kaese * 0.07)
    ? ueberlauf({ x: p.x, y: p.y, r: 19.5 * p.gross * (kind === 'bacon' ? 0.62 : 1) }, stufe, lauf, 0.94 + kaese * 0.05) : '';
  portionen.forEach(({ kind, i }, nr) => {
    const rnd = zufall(samen(kind, i) + 9);
    const frisch = nr === neu;
    if (kind === 'cheese') {
      if (stufe === 'raw') {
        unten += raspel(streue(150, 111, [], [], zufall(samen(kind, i))).map((p) => p), 1, frisch ? 3 : -1);
        oben += raspel(streue(16, 100, [], [], rnd), 0.95, frisch ? 20 : -1);
      }
      return;
    }
    const [zahl, g] = { tomato: [8, 1.12], mushroom: [8, 1.08], bacon: [19, 0.8] }[kind];
    const p = mitGroesse(streue(zahl, 92, vonSorte[kind], alle, rnd, 1.6), g, rnd);
    vonSorte[kind].push(...p);
    alle.push(...p);
    mitte += p.map((q, j) => stueck(kind, stufe, q, frisch ? j : -1) + laeuft(kind, q)).join('');
  });
  if (stufe !== 'raw' && kaese) {
    const rnd = zufall(3);
    const decke = [];
    for (let k = 0; k < 24; k++) decke.push({ ...kreis(k * 15, 91 + rnd() * 6), r: 16 + rnd() * 8 });
    for (let k = 0; k < 14; k++) decke.push({ ...kreis(k * 26, 62), r: 24 });
    for (let k = 0; k < 7; k++) decke.push({ ...kreis(k * 52, 28), r: 28 });
    unten = schmelz(decke, stufe, { flecken: 0.42 });
  }
  return unten + mitte + oben;
}

export const STILE = {
  a: { name: 'Gestreut', satz: 'Viele kleine Stücke, locker über die ganze Pizza verteilt.', belege: gestreut },
  b: { name: 'Gelegt', satz: 'Wenige große Stücke, ordentlich in Ringen gelegt.', belege: gelegt },
  c: { name: 'Überbacken', satz: 'Dicht belegt, alles steckt in einer dicken Käsedecke.', belege: ueberbacken },
};

/** Ganze Pizza von oben, Mitte bei 0, Radius 147. */
export const pizza = (stil, belag, stufe, neu = -1, id = 'p') => boden(stufe, id + stufe) + `<g class="belag">${STILE[stil].belege(belag, stufe, neu)}</g>`;
export { SAUCE };
