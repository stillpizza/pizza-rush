// Wegwerf-Prototyp „Food Truck“: vier Hauptansichten, Zettel oben, Stationen unten, Tacho im Ofen.
// Bewusst ohne Phaser, Tests und Texte-Datei. Wird nie übernommen.
import schrift from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2?url';
import { audioOutput } from '../src/audioOutput';
import { music } from '../src/music';
import { speaker } from '../src/sound';
import * as Z from './zeichnen.js';

const { INK, PINK, GELB, PINKB, PAPIER, SCHWARZ, FARBE, box, txt, svg, img, nr, ring, tacho, smile, balken, cutter, leaf, flame, brett, truckIcon, karton, glas, kasse, knopf, karo, rund, fire, mensch } = Z;
const adressen = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop().split('.')[0], v]));
Object.assign(Z.src, adressen(import.meta.glob('../src/images/*.svg', { eager: true, query: '?url', import: 'default' })));
const BILD = adressen(import.meta.glob('./bilder/*.webp', { eager: true, query: '?url', import: 'default' }));
document.head.append(Object.assign(document.createElement('style'), { textContent: `@font-face{font-family:F;src:url(${schrift})}` }));
for (const url of [...Object.values(Z.src), ...Object.values(BILD)]) new Image().src = url;

// ================= Spielwerte zum Drehen
const STUFE = 6; // Sekunden je Backstufe
const GEDULD = { wait: 110, unterwegs: 190, box: 80 }; // Sekunden von voll bis leer
const ANKUNFT = [17, 26];
const MAX_VORRAT = 8, MAX_ZETTEL = 4, MAX_SCHLANGE = 4, PLAETZE = 3;
const SORTEN = ['mushroom', 'tomato', 'cheese', 'bacon'];
const KROSS = ['Roh', 'Zart', 'Klassisch', 'Kross', 'Verbrannt'];
const EXTRA = { basilikum: 'Basilikum', rucola: 'Rucola', parmesan: 'Parmesan' };
const tempo = Number(new URLSearchParams(location.search).get('tempo')) || 1;

// ================= Hilfen
const buehne = document.getElementById('buehne');
const zufall = (a, b) => a + Math.random() * (b - a), wahl = (a) => a[Math.floor(Math.random() * a.length)];
const mische = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
const ebene = (eltern = buehne) => { const e = el('<div class="ebene"></div>'); eltern.append(e); return e; };
// Verlaufs-Kennungen (u12) zählen bei jedem Zeichnen hoch und dürfen kein Neuzeichnen auslösen.
const setze = (e, html) => { const stand = html.replace(/\bu\d+\b/g, 'u'); if (e.stand !== stand) { e.stand = stand; e.innerHTML = html; } };
const bild = (n, x, y, w, h, extra = '') => `<img src="${BILD[n]}" decoding="sync" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}">`;
const in_ = (p, x, y, w, h) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
const oval = (p, x, y, rx, ry) => ((p.x - x) / rx) ** 2 + ((p.y - y) / ry) ** 2 <= 1;
const ton = (n, d) => speaker.play(n, d);

const rucola = (x, y, d, r) => svg(x - d / 2, y - d / 2, d, d, '0 0 40 40', '<path d="M20 39Q17 30 10 31Q13 25 7 22Q13 20 9 13Q16 13 14 6Q19 9 20 1Q21 9 26 6Q24 13 31 13Q27 20 33 22Q27 25 30 31Q23 30 20 39" fill="#2f7d2a"/><path d="M20 38V6" stroke="#8fd35c" stroke-width="2.5"/>', `transform:rotate(${r}deg)`);
const parmesan = (x, y, d, r) => svg(x - d / 2, y - d / 2, d, d, '0 0 40 40', '<g fill="#ffe28a" stroke="#c99a2e" stroke-width="1.6"><rect x="4" y="8" width="25" height="8" rx="3" transform="rotate(-18 16 12)"/><rect x="12" y="17" width="25" height="8" rx="3" transform="rotate(14 24 21)"/><rect x="4" y="27" width="25" height="8" rx="3" transform="rotate(-8 16 31)"/></g>', `transform:rotate(${r}deg)`);
const extraBild = (k, x, y, d, r = 0) => ({ basilikum: leaf, rucola, parmesan })[k](x, y, d, r);

// ================= Kundschaft
const faerbe = (o, paare, neu) => { let s = JSON.stringify({ ...o, ...neu }); for (const [a, b] of paare) s = s.replaceAll(a, b); return JSON.parse(s); };
const { RIO, MAX, LIV, JUN, ROSA } = Z;
const lang = (c) => `<path d="M36 78Q28 18 80 16T124 78Q120 52 100 42Q74 60 48 54Q40 62 36 78" fill="${c}"/>`;
const LEUTE = [RIO, MAX, LIV, JUN, ROSA,
  faerbe(RIO, [[PINK, '#35c759'], ['#ff9cc2', '#a8f0b8'], ['#5b2140', '#2a4a30']], { skin: '#f0c39a', hose: '#5a2030' }),
  { skin: '#8a5230', hair: '#221512', braue: '#221512', shirt: '#ffc81e', hose: '#2d3a55', lang: 1, haar: lang('#221512'), extra: '<circle cx="37" cy="92" r="4" fill="#27c7d9"/><circle cx="123" cy="92" r="4" fill="#27c7d9"/>' },
  faerbe(JUN, [['#1fa8a0', '#e2321f'], ['#2cc7bd', '#ff5a42'], ['#9468dc', '#9aa3ab']], { skin: '#7a4a2c', shirt: '#6f7680' }),
  faerbe(ROSA, [['#d9dde2', '#c9451c'], ['#9aa0a8', '#8a2f10']], { skin: '#f6d0ae', shirt: '#2b4a9a', hose: '#17181c' }),
  faerbe(MAX, [['#1b1412', '#8a4a20'], ['#e2321f', '#1f9a6b']], { skin: '#f3cba6', shirt: '#b0563a', extra: '' })];
const gesicht = {};
const portraet = (i, mund) => (gesicht[i + mund] ??= 'data:image/svg+xml,' + encodeURIComponent(mensch(80, 250, 1, { ...LEUTE[i], mund: mund === 'sauer' ? 'ernst' : mund })
  .replace(/<svg style="[^"]*"/, '<svg xmlns="http://www.w3.org/2000/svg"').replace('width="160" height="250" viewBox="0 0 160 250"', 'width="480" height="870" viewBox="0 -40 160 290"')
  .replace(mund === 'sauer' ? '<path d="M68 105H92"' : '~', '<path d="M64 110Q80 97 96 110" fill="none"')
  .replace(mund === 'sauer' ? /<path d="M53 63Q63 57 72 62M88 62Q97 57 107 63"/ : '~', '<path d="M53 58L73 66M87 66L107 58"')));
const laune = (m) => (m > 0.5 ? '' : m > 0.22 ? 'ernst' : 'sauer');

// ================= Zustand
let G;
const neu = () => ({ auftraege: [], schlange: [], geld: 0, trinkgeld: 0, verkauft: 0, sterne: 0, vorrat: { mushroom: 4, tomato: 4, cheese: 3, bacon: 4 }, brett: null, ansicht: 0, schneiden: false, details: null, zeit: 0, naechster: 0.4, ankunft: 0, id: 0, tipps: {} });
let phase = 'start';
const bei = (ort) => G.auftraege.filter((o) => o.ort === ort);
const inArbeit = () => bei('prep')[0], fertigO = () => bei('finish')[0], abholer = () => bei('box')[0];
const stufeVon = (o) => Math.min(4, Math.floor(o.back));
const imOfen = () => bei('oven').sort((a, b) => Math.max(0, a.wunsch.back - a.back) - Math.max(0, b.wunsch.back - b.back))[0];
const zaehle = (o) => (o.belag ?? []).reduce((a, t) => ((a[t.k] = (a[t.k] ?? 0) + 1), a), {});

function neuerKunde() {
  const benutzt = [...G.schlange, ...G.auftraege].map((o) => o.wer), frei = LEUTE.map((_, i) => i).filter((i) => !benutzt.includes(i));
  const sorten = mische(SORTEN).slice(0, Math.random() < 0.45 ? 2 : 3), leicht = G.ankunft < 2;
  const belag = Object.fromEntries(sorten.map((k) => [k, leicht ? 1 : wahl([1, 1, 2, 2])]));
  G.schlange.push({ id: ++G.id, wer: frei.length ? wahl(frei) : 0, ort: 'wait', laune: 1, back: 0, schnitte: [], extras: [], wunsch: { belag, back: leicht ? 2 : wahl([1, 2, 2, 3]), stueck: leicht ? 4 : wahl([4, 6, 6, 8]), extra: Math.random() < 0.3 ? null : wahl(Object.keys(EXTRA)) } });
  G.ankunft++;
}
function annehmen() {
  const o = G.schlange[0]; if (!o) return;
  if (G.auftraege.length >= MAX_ZETTEL) return melde('Erst eine Pizza ausliefern', 196, 400);
  G.schlange.shift(); o.n = [1, 2, 3, 4, 5].find((n) => !G.auftraege.some((a) => a.n === n)); o.ort = 'prep'; o.laune = Math.min(1, o.laune + 0.15); G.auftraege.push(o); ton('place'); pulsNav(1);
}

// ================= Bewertung beim Abkassieren
const winkelSterne = (o) => {
  const w = [...o.schnitte].sort((a, b) => a - b); if (w.length < 2) return w.length;
  const soll = 180 / w.length, ab = Math.max(...w.map((a, i) => Math.abs((i + 1 < w.length ? w[i + 1] : w[0] + 180) - a - soll)));
  return Math.max(0, (ab < 14 ? 3 : ab < 26 ? 2 : 1) - (w.length * 2 === o.wunsch.stueck ? 0 : 1));
};
const rechnung = (o) => {
  const hat = zaehle(o), soll = o.wunsch.belag; let f = 0; for (const k of SORTEN) f += Math.abs((hat[k] ?? 0) - (soll[k] ?? 0));
  const ex = [...new Set(o.extras.map((e) => e.k))]; f += ex.filter((k) => k !== o.wunsch.extra).length + (o.wunsch.extra && !ex.includes(o.wunsch.extra) ? 1 : 0);
  const s = { Belag: Math.max(0, 3 - f), Backen: Math.max(1, 3 - Math.abs(o.stufe - o.wunsch.back)), Schnitt: winkelSterne(o), Wartezeit: o.laune > 0.55 ? 3 : o.laune > 0.3 ? 2 : o.laune > 0.08 ? 1 : 0 };
  const summe = Object.values(s).reduce((a, b) => a + b, 0), preis = Math.max(2, 6 + 2 * Object.values(soll).reduce((a, b) => a + b, 0) - 2 * f);
  return { s, summe, preis, tip: summe >= 12 ? 5 : summe >= 10 ? 3 : summe >= 8 ? 1 : 0 };
};
function kassieren(o) {
  const r = o.rechnung; G.geld += r.preis + r.tip; G.trinkgeld += r.tip; G.verkauft++; G.sterne += r.summe / 4;
  G.auftraege = G.auftraege.filter((a) => a !== o); ton('sold'); if (r.tip) { setTimeout(() => ton('tip'), 180); fliege(svg(0, 0, 40, 22, '0 0 40 22', '<rect width="40" height="22" rx="3" fill="#4fae5a"/><circle cx="20" cy="11" r="6" fill="#dff1d8"/>'), 40, { x: 292, y: 500 }, { x: 28, y: 352 }, 1, 450); }
  melde('+' + (r.preis + r.tip) + ' $', 230, 300, '#43d65c', 36);
}

// ================= Ebenen
let L = {};
function baue() {
  buehne.innerHTML = Z.defsSvg; L = {};
  L.tresen = ebene(); L.tresen.innerHTML = `<div style="left:0;top:82px;width:393px;height:300px;overflow:hidden">${bild('strasse', 0, 0, 393, 300)}<img class="auto zurueck" src="${BILD.bus}" style="--k:.62;top:140px;width:140px;height:60px;animation-duration:11s;animation-delay:-4s"><img class="auto zurueck" src="${BILD.taxi}" style="--k:.62;top:146px;width:104px;height:56px;animation-duration:7.5s;animation-delay:-1s"><img class="auto" src="${BILD.taxi}" style="--k:.82;top:172px;width:104px;height:56px;animation-duration:6.4s;animation-delay:-2s"><img class="auto" src="${BILD.taxi}" style="--k:.82;top:172px;width:104px;height:56px;animation-duration:6.4s;animation-delay:-5.6s"></div>`;
  L.leute = ebene(L.tresen); L.tresen.append(el(bild('rahmen', 0, 82, 393, 467))); L.theke = ebene(L.tresen);
  L.prep = ebene(); L.prep.innerHTML = bild('zubereiten', 0, 82, 393, 467); L.schalen = ebene(L.prep); L.pizza = ebene(L.prep); L.prepKnopf = ebene(L.prep); L.prep.append(L.kelle = el(img('ladle', 82, 118, 66, 62)));
  L.ofen = ebene(); L.ofen.innerHTML = bild('ofen', 0, 82, 393, 467) + '<div class="feuer" style="left:126px;top:120px;width:150px;height:114px">' + svg(0, 0, 150, 114, '126 40 150 114', fire(166, 148, 0.8) + fire(200, 146, 1.05) + fire(234, 148, 0.75)) + '</div>'; L.plaetze = ebene(L.ofen); L.ofenTipp = ebene(L.ofen);
  L.fertig = ebene(); L.fertig.innerHTML = bild('fertig', 0, 82, 393, 467); L.rund = ebene(L.fertig); L.schnitt = ebene(L.fertig);
  L.leisten = ebene(); L.oben = ebene(L.leisten); L.unten = ebene(L.leisten);
  L.karte = ebene();
  L.cut = ebene(); L.cut.innerHTML = bild('schneiden', 0, 0, 393, 659); L.flug = ebene(L.cut); L.spur = ebene(L.cut); L.cutSchalen = ebene(L.cut);
  L.zieh = ebene(); L.effekt = ebene(); L.maske = ebene();
  leuteEl.clear(); ofenEl.clear(); fliegend = [];
}

// ================= Leisten
const gesichtsIcon = (o, x, y, d) => (o.laune > 0.22 ? smile(x, y, d, o.laune > 0.45) : smile(x, y, d, false).replace('M15 33H33', 'M14 36Q24 26 34 36').replaceAll('#ffb21e', '#ff6a4a').replaceAll('#e0641a', '#b3201a').replaceAll('#ffe9a8', '#ffb9a0'));
const zettel = (o, x, w, art, hell) => {
  const y = 9, h = 66, bg = art === 'belegen', m = o.laune > 0.45, W = o.wunsch, k = Object.keys(W.belag);
  let c = box(x, y, w, h, PAPIER + 'border-radius:3px 3px 9px 9px;box-shadow:0 2px 5px #000a' + (art || hell ? ',0 0 0 3px #ffc81e' : '')) + box(x + w / 2 - 10, y - 5, 20, 10, 'background:linear-gradient(#f5f7f8,#8b949c);border-radius:3px;box-shadow:0 1px 2px #0006');
  c += nr(o.n, FARBE[o.n], x + 14, y + 20 + (bg ? 5 : 0), 19 + (bg ? 2 : 0)) + gesichtsIcon(o, x + 39.5, y + 20 + (bg ? 5 : 0), 25 + (bg ? 2 : 0))
    + `<div data-balken="${o.id}">` + balken(x + 6, y + (bg ? 48 : 55), art ? 46 : w - 12, bg ? 8 : 6, 1, m) + '</div>';
  if (!art) return c + k.map((q, i) => img(q, x + w / 2 + (i - (k.length - 1) / 2) * 16.5, y + 43, 16)).join('');
  if (!bg) c += k.map((q, i) => img(q, x + 29 + (i - (k.length - 1) / 2) * 15, y + 43, 14)).join('');
  c += box(x + 56.5, y + 9, 1.5, h - 18, 'background:#c9ced3');
  if (bg) { const hat = zaehle({ belag: G.brett?.belag }); c += k.map((q, i) => { const s = hat[q] ?? 0, d = s === W.belag[q], zu = s > W.belag[q], b = k.length === 2 ? 36 : 23.5, xx = x + 61 + i * (b + 1.5); return box(xx, y + 10, b, 47, `border-radius:7px;background:${d ? '#2f9e44' : zu ? '#e0242c' : '#e3e6e9'}`) + img(q, xx + b / 2, y + 24, 20) + txt(s + '/' + W.belag[q], xx + b / 2, y + 46, 12.5, d || zu ? '#fff' : INK); }).join(''); }
  if (art === 'backen') c += tacho(x + 89, y + 25, 34, W.back) + txt(KROSS[W.back], x + 89, y + 52, 12.5);
  if (art === 'fertig') { const sx = W.extra ? 80 : 98; c += cutter(x + sx, y + 23, 25) + txt(W.extra ? W.stueck : W.stueck + ' Stück', x + sx, y + 48, W.extra ? 17 : 13) + (W.extra ? extraBild(W.extra, x + 118, y + 23, 25) + txt({ basilikum: 'Basil.', rucola: 'Rucola', parmesan: 'Parm.' }[W.extra], x + 118, y + 47, 11.5) : ''); }
  return c;
};
let zettelOrte = [];
function malOben() {
  const art = ['', 'belegen', 'backen', 'fertig'][G.ansicht], akt = [null, inArbeit(), imOfen(), fertigO()][G.ansicht], hell = G.details ?? (G.ansicht === 0 ? abholer() : null);
  let x = 67, c = box(0, 0, 393, 82, SCHWARZ + 'box-shadow:0 2px 6px #0008') + box(0, 5, 393, 5, 'background:linear-gradient(#f5f7f8,#7d868e)') + box(4, 13, 58, 29, 'background:#0c0d10;border:2px solid #ffc81e;border-radius:9px;box-sizing:border-box') + txt(G.geld + ' $', 33, 28, 16, '#ffd84a') + box(4, 47, 58, 29, GELB + 'border-radius:9px;') + box(28, 55, 4, 13, 'background:#17181c;border-radius:2px') + box(35, 55, 4, 13, 'background:#17181c;border-radius:2px');
  zettelOrte = [];
  for (const o of G.auftraege) { const a = o === akt, w = a ? (art === 'backen' ? 121 : 139) : 55; c += zettel(o, x, w, a && art, o === hell); zettelOrte.push({ o, x, w }); x += w + 4.5; }
  if (x < 320) c += rund('NYC', 'PUNK', Math.max(x + 40, 330), 43, 48, PINK, '#fff', -9);
  setze(L.oben, c);
  for (const o of G.auftraege) for (const b of document.querySelectorAll(`[data-balken="${o.id}"]`)) { const [g, v] = b.children; v.style.width = parseFloat(g.style.width) * o.laune + 'px'; }
}
const NAV = [['Tresen', truckIcon], ['Zubereiten', (x, y, w) => img('pizza-raw', x, y, w * 1.35, w * 0.81)], ['Ofen', flame], ['Fertig', brett]], DY = 556;
const amZiel = (o) => o.ort === 'oven' && stufeVon(o) === o.wunsch.back;
const zahl = (n, x, y, ruft) => (n ? box(x - 13, y - 13, 26, 26, `border-radius:50%;background:${ruft ? '#1fa53a' : '#17181c'};box-shadow:0 0 0 2.5px #fff${ruft ? ',0 0 0 7px #43d65c77' : ''}`).replace('<div', `<div class="${ruft ? 'puls' : ''}"`) + txt(n, x, y, 17, '#fff') : '');
function malUnten() {
  const Zz = [G.schlange.length + bei('box').length, bei('prep').length, bei('oven').length, bei('finish').length], ruft = [bei('box').length > 0, false, bei('oven').some(amZiel), false];
  setze(L.unten, box(0, DY - 7, 393, 110, SCHWARZ + 'box-shadow:0 -2px 6px #0007') + karo(0, DY - 7, 393, 8, 4) + [0, 1, 2, 3].sort((a, q) => (a === G.ansicht) - (q === G.ansicht)).map((i) => {
    const [t, ic] = NAV[i], x = 5 + i * 96.5, on = i === G.ansicht, y = DY + (on ? 4 : 10), h = on ? 88 : 78, m = x + 46.5;
    return box(x, y, 93, h, (on ? GELB + 'box-shadow:0 0 0 3px #fff,0 3px 7px #000a;' : 'background:linear-gradient(#f6f8f9,#c5ccd2);box-shadow:0 2px 4px #000a,inset 0 2px 0 #fff;') + 'border-radius:14px;') + ic(m - 6, y + h * 0.38, on ? 44 : 39) + txt(t, m, y + h - 14, on ? 16.5 : 15.5) + zahl(Zz[i], x + 77, y + 17, ruft[i]);
  }).join(''));
}
const navMitte = (i) => ({ x: 45 + i * 96.5, y: 596 });
const pulsNav = (i) => { const p = navMitte(i), e = el(box(p.x - 46, p.y - 34, 93, 80, 'border-radius:14px;border:5px solid #43d65c;box-sizing:border-box')); L.effekt.append(e); e.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.35)' }], 450).onfinish = () => e.remove(); };

// ================= 1 Tresen
const leuteEl = new Map(), PLATZ = [[108, 0.82], [212, 0.57], [282, 0.48], [340, 0.41], [374, 0.35]];
const setzeMensch = (e, x, k) => { e.style.transform = `translate(${x - 80 * k}px,${222 + 250 * k - 290 * k}px) scale(${k})`; e.style.zIndex = Math.round(k * 100); };
function malTresen() {
  const ab = abholer(), reihe = ab ? [ab, ...G.schlange] : G.schlange, da = new Set();
  reihe.slice(0, 5).forEach((o, i) => {
    da.add(o.id); let e = leuteEl.get(o.id); const m = o.ort === 'box' ? ((o.rechnung ??= rechnung(o)).summe >= 9 ? 'gross' : o.rechnung.summe >= 6 ? '' : 'ernst') : laune(o.laune), s = portraet(o.wer, m);
    if (!e) { e = el('<img class="mensch">'); setzeMensch(e, o.ort === 'box' ? -70 : 450, PLATZ[i][1]); L.leute.append(e); leuteEl.set(o.id, e); e.getBoundingClientRect(); }
    if (e.dataset.m !== m) { e.src = s; e.dataset.m = m; } setzeMensch(e, ...PLATZ[i]);
  });
  for (const [id, e] of leuteEl) if (!da.has(id)) { leuteEl.delete(id); setzeMensch(e, 480, 0.6); e.style.opacity = 0; setTimeout(() => e.remove(), 500); }
  const o = reihe[0]; let c = glas(28, 386, 0.92, Math.min(5, Math.ceil(G.trinkgeld / 4))) + kasse(350, 388, (ab ? ab.rechnung.preis + ab.rechnung.tip : G.geld) + ' $');
  if (!o) c += box(70, 440, 253, 60, PAPIER + 'border-radius:14px;box-shadow:0 0 0 3px #17181c') + txt('Gerade wartet niemand', 196, 470, 18);
  else if (o.ort === 'box') {
    const r = o.rechnung;
    c += karton(200, 360, 112, 0) + nr(o.n, FARBE[o.n], 248, 332, 30) + box(10, 412, 373, 132, PAPIER + 'box-shadow:0 0 0 3px #17181c,0 4px 9px #000a;border-radius:12px') + Object.entries(r.s).map(([t, n], i) => txt(t, 24, 433 + i * 30, 16, INK, 'left') + txt('★'.repeat(n) + `<span style="color:#cfd3d7">${'★'.repeat(3 - n)}</span>`, 184, 433 + i * 30, 18, '#f5a100', 'right')).join('')
      + box(198, 424, 2, 108, 'background:#c9ced3') + txt('Preis', 214, 432, 16, INK, 'left') + txt(r.preis + ' $', 368, 432, 17, INK, 'right') + txt('Trinkgeld', 214, 458, 16, INK, 'left') + txt('+' + r.tip + ' $', 368, 458, 17, '#1d8a35', 'right') + knopf(r.preis + r.tip + ' $ kassieren', 291, 507, 156, GELB, INK, 18.5, 48);
  } else {
    const W = o.wunsch, k = Object.keys(W.belag), dx = k.length === 2 ? 72 : 59, voll = G.auftraege.length >= MAX_ZETTEL, y = 414;
    const rest = [[tacho(0, 0, 40, W.back), KROSS[W.back]], [cutter(0, 0, 34), W.stueck + ' Stück'], ...(W.extra ? [[extraBild(W.extra, 0, 0, 34), EXTRA[W.extra]]] : [])], b = 185 / rest.length;
    c += svg(80, 392, 44, 26, '0 0 44 26', '<path d="M2 26L24 2L42 26Z" fill="#fff" stroke="#17181c" stroke-width="3"/>') + box(10, y, 373, 74, PAPIER + 'border-radius:14px;box-shadow:0 0 0 3px #17181c,0 4px 8px #000a;') + k.map((q, i) => img(q, 33 + i * dx, y + 37, 40) + txt('×' + W.belag[q], 61 + i * dx, y + 42, 17)).join('') + box(190, y + 11, 1.5, 52, 'background:#c9ced3')
      + rest.map(([q, t], i) => { const x = 194 + (i + 0.5) * b; return `<div style="left:${x}px;top:${y + 27}px">${q}</div>` + txt(t, x, y + 60, 13); }).join('') + knopf(voll ? 'Erst eine ausliefern' : 'Bestellung annehmen', 196, 520, 238, voll ? 'background:linear-gradient(#e3e6e9,#aab1b8);' : GELB);
  }
  setze(L.theke, c);
}
function tippTresen(p) {
  const ab = abholer(); if (ab) { if (in_(p, 205, 475, 178, 70)) kassieren(ab); return; }
  if (G.schlange.length && in_(p, 60, 492, 272, 56)) annehmen();
}

// ================= 2 Zubereiten
const PX = 196, PY = 291, schale = (x, y, w, h, k, n, unten, farbe) => [[-0.2, 0.36], [0.2, 0.34], [0, 0.5], [-0.2, 0.62], [0.22, 0.6], [0.02, 0.3]].slice(0, Math.min(6, n)).sort((a, b) => a[1] - b[1]).map(([dx, dy]) => img(k, x + dx * w, y + dy * h, w * 0.46)).join('') + box(x - 24, y + h - 15, 48, 23, `border-radius:8px;background:${farbe};box-shadow:0 0 0 2px #fff,0 2px 3px #0006`) + txt(unten, x, y + h - 3, 15.5, '#fff');
const hinweis = (t, y, x = 196) => box(x - 118, y - 14, 236, 28, 'background:#17181ce0;border-radius:14px') + txt(t, x, y + 1, 15.5, '#fff');
const kannBacken = () => G.brett?.sauce && G.brett.belag.length > 0 && inArbeit() && bei('oven').length < PLAETZE;
function malPrep() {
  setze(L.schalen, SORTEN.map((k, i) => schale(51 + i * 97, 392, 88, 84, k, G.vorrat[k], G.vorrat[k], G.vorrat[k] < 2 ? '#e0242c' : '#17181c')).join(''));
  const b = G.brett, o = inArbeit(); let c = '', h = '';
  if (!b) h = o ? 'Teig auf das Papier ziehen' : 'Teig geht auch schon auf Vorrat';
  else {
    c += img(b.sauce ? 'pizza-raw' : 'dough-' + b.teig, PX, PY, 272, 163) + b.belag.map((t) => img(t.k, t.x, t.y, 50)).join('');
    h = b.teig < 3 ? 'Teig antippen zum Ausrollen' : !b.sauce ? 'Kelle auf den Teig ziehen' : !b.belag.length ? (o ? 'Zutaten auf die Pizza ziehen' : 'Nimm erst eine Bestellung an') : '';
  }
  if (h) c += hinweis(h, b ? 221 : PY);
  if (o) c += nr(o.n, FARBE[o.n], 60, 214, 32);
  setze(L.pizza, c); L.kelle.style.visibility = zug?.art === 'kelle' ? 'hidden' : '';
  setze(L.prepKnopf, knopf('Mehr Zutaten', 104, 520, 172) + knopf(bei('oven').length >= PLAETZE ? 'Ofen ist voll' : 'In den Ofen', 292, 520, 166, kannBacken() ? PINKB : 'background:linear-gradient(#b9bfc5,#8b949c);', '#fff'));
}
const legTeig = () => { if (G.brett) return melde('Hier liegt schon einer', 196, 260); G.brett = { teig: 0, sauce: false, belag: [] }; ton('place'); };
const sauce = () => { if (G.brett?.teig === 3 && !G.brett.sauce) { G.brett.sauce = true; ton('sauce'); return true; } return false; };
function belege(k, x, y) {
  const b = G.brett; if (!b?.sauce) return melde(b ? 'Erst die Sauce' : 'Erst der Teig', 196, 260); if (b.belag.length >= 8) return melde('Mehr passt nicht drauf', 196, 260); if (!G.vorrat[k]) return;
  G.vorrat[k]--; const w = Math.atan2((y - PY) / 42, (x - PX) / 92), r = Math.min(1, Math.hypot((x - PX) / 92, (y - PY) / 42)); b.belag.push({ k, x: PX + Math.cos(w) * r * 92, y: PY + Math.sin(w) * r * 42 }); b.belag.sort((p, q) => p.y - q.y); ton('land'); ton(k);
}
function inDenOfen() {
  if (bei('oven').length >= PLAETZE) return melde('Der Ofen ist voll', 196, 440); if (!inArbeit()) return melde('Nimm erst eine Bestellung an', 196, 440); if (!kannBacken()) return melde('Die Pizza ist noch nicht belegt', 196, 440);
  const o = inArbeit(); o.belag = G.brett.belag; o.ort = 'oven'; o.back = 0; o.platz = [0, 1, 2].find((i) => !bei('oven').some((q) => q !== o && q.platz === i));
  fliege(img('pizza-raw', 136, 81, 272, 163) + o.belag.map((t) => img(t.k, t.x - PX + 136, t.y - PY + 81, 50)).join(''), 272, { x: PX, y: PY }, navMitte(2), 0.2); G.brett = null; ton('oven');
}

// ================= 3 Ofen
const ofenEl = new Map(), OFEN = [[114, 312, 150], [282, 330, 150], [188, 428, 174]], BP = ['pizza-raw', 'pizza-half', 'pizza-done', 'pizza-browned', 'pizza-burnt'];
function malOfen() {
  const da = new Set();
  for (const o of bei('oven')) {
    da.add(o.id); let e = ofenEl.get(o.id); if (!e) { e = el('<div class="ebene"><div></div><div></div></div>'); L.plaetze.append(e); ofenEl.set(o.id, e); }
    const [x, y, s] = OFEN[o.platz], st = stufeVon(o), k = s / 272;
    setze(e.children[0], (amZiel(o) ? box(x - s * 0.54, y - s * 0.34, s * 1.08, s * 0.66, 'border-radius:50%;box-shadow:0 0 0 4px #43d65c,0 0 22px 6px #43d65c') : '') + img(BP[st], x, y, s, s * 0.6) + (st < 4 ? o.belag.map((t) => img(t.k, x + (t.x - PX) * k, y + (t.y - PY) * k, 50 * k * 1.15)).join('') : ''));
    setze(e.children[1], ring(o.n, FARBE[o.n], x + s * 0.4, y - s * 0.31, 60, Math.round(klemme(o.back, 0.02, 5) * 40) / 40, o.wunsch.back).replace(/u\d+/g, 'r' + o.id));
  }
  for (const [id, e] of ofenEl) if (!da.has(id)) { e.remove(); ofenEl.delete(id); }
  setze(L.ofenTipp, !da.size ? hinweis('Der Ofen ist leer', 340) : G.tipps.ofen ? '' : hinweis('Ring grün? Pizza antippen!', 526));
}
function tippOfen(p) {
  const o = bei('oven').find((q) => { const [x, y, s] = OFEN[q.platz]; return oval(p, x, y, s * 0.56, s * 0.36) || Math.hypot(p.x - x - s * 0.4, p.y - y + s * 0.31) < 34; }); if (!o) return;
  const [x, y, s] = OFEN[o.platz], st = stufeVon(o);
  if (st === 0) return melde('Noch roh', x, y - 30);
  const flug = img(BP[st], s / 2, s * 0.3, s, s * 0.6) + (st < 4 ? o.belag.map((q) => img(q.k, s / 2 + ((q.x - PX) * s) / 272, s * 0.3 + ((q.y - PY) * s) / 272, (58 * s) / 272)).join('') : '');
  if (st === 4) { o.ort = 'prep'; o.belag = null; o.back = 0; ton('failed'); melde('Verbrannt! Noch mal neu', 196, y - 40, '#ff6a5a'); fliege(flug, s, { x, y }, { x, y: 720 }, 0.6); return; }
  if (st === o.wunsch.back) G.tipps.ofen = 1; o.ort = 'finish'; o.stufe = st; ton('place'); melde(st === o.wunsch.back ? 'Genau richtig!' : st < o.wunsch.back ? 'Etwas früh' : 'Etwas spät', x, y - 40, st === o.wunsch.back ? '#43d65c' : '#ffd84a'); fliege(flug, s, { x, y }, navMitte(3), 0.3);
}

// ================= 4 Fertig machen
const CX = 196, CY = 266, CR = 150, RAND = [['#f7e6c0', '#e8c98d'], ['#f6d595', '#dba14b'], ['#f3b95c', '#c9792a'], ['#d98a35', '#94491a']];
const grossePizza = (o) => {
  const [a, b] = RAND[o.stufe], q = 'g' + o.id, k = 1.3; let z = o.id * 7.31; const r = () => ((z = (z * 9301 + 49.297) % 233.28), z / 233.28);
  const wellig = (rad, n, h) => 'M' + Array.from({ length: n }, (_, i) => { const w = (i / n) * 2 * Math.PI, rr = rad + (r() - 0.5) * h; return (150 + Math.cos(w) * rr).toFixed(1) + ' ' + (150 + Math.sin(w) * rr).toFixed(1); }).join('L') + 'Z';
  return svg(CX - CR, CY - CR, 300, 300, '0 0 300 300', `<defs><radialGradient id="${q}" cx=".4" cy=".34" r=".7"><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><radialGradient id="${q}k" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="${['#ffdf7a', '#ffd257', '#f9b936', '#e2932a'][o.stufe]}"/></radialGradient></defs><circle cx="150" cy="150" r="147" fill="url(#${q})"/>`
    + Array.from({ length: 5 + o.stufe * 5 }, () => { const w = r() * 6.283, rr = 126 + r() * 14; return `<ellipse cx="${(150 + Math.cos(w) * rr).toFixed(1)}" cy="${(150 + Math.sin(w) * rr).toFixed(1)}" rx="${(4 + r() * 6).toFixed(1)}" ry="${(3 + r() * 3).toFixed(1)}" fill="${['#e2c084', '#c88a3c', '#a8621f', '#5e2c10'][o.stufe]}" opacity=".7"/>`; }).join('')
    + `<circle cx="150" cy="150" r="121" fill="#a8200f"/><circle cx="150" cy="150" r="118" fill="#d8341c"/><path d="${wellig(110, 34, 13)}" fill="url(#${q}k)" stroke="url(#${q}k)" stroke-width="7" stroke-linejoin="round"/>` + Array.from({ length: 9 }, () => { const w = r() * 6.283, rr = r() * 92; return `<circle cx="${(150 + Math.cos(w) * rr).toFixed(1)}" cy="${(150 + Math.sin(w) * rr).toFixed(1)}" r="${(9 + r() * 8).toFixed(1)}" fill="#fff6cf" opacity=".6"/>`; }).join('') + '<path d="M52 92Q88 34 150 26" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".35"/>')
    + o.belag.map((t) => img(t.k, CX + ((t.x - PX) / 92) * 72, CY + ((t.y - PY) / 42) * 72, 50 * k * 0.92)).join('');
};
function malFertig() {
  const o = fertigO(); let c = '';
  if (!o) c = box(CX - CR + 6, CY - CR + 6, 288, 288, 'border-radius:50%;border:3px dashed #ffffff55;box-sizing:border-box') + txt('Noch keine', CX, CY - 12, 21, '#fff') + txt('Pizza hier', CX, CY + 15, 21, '#fff');
  else {
    const n = o.wunsch.stueck / 2, strich = (w, r1, r2) => { const a = (w * Math.PI) / 180; return `M${CX + Math.sin(a) * r1} ${CY - Math.cos(a) * r1}L${CX + Math.sin(a) * r2} ${CY - Math.cos(a) * r2}`; };
    c = grossePizza(o) + o.extras.map((e) => e.teile.map((t) => extraBild(e.k, t.x, t.y, 34, t.r)).join('')).join('')
      + svg(0, 0, 393, 659, '0 0 393 659', o.schnitte.map((w) => `<path d="${strich(w, -148, 148)}" stroke="#4a1408" stroke-width="6" stroke-linecap="round" opacity=".8"/><path d="${strich(w, -148, 148)}" stroke="#ffe9b0" stroke-width="1.5" opacity=".7" transform="translate(2.5 1)"/>`).join('') + Array.from({ length: n * 2 }, (_, i) => `<path d="${strich((i * 180) / n, 156, 167)}" stroke="#ffc81e" stroke-width="5" stroke-linecap="round"/>`).join('')) + nr(o.n, FARBE[o.n], 44, 114, 32);
    if (!o.schnitte.length && !zug) c += hinweis('Quer über die Pizza wischen', 432);
    else if (o.schnitte.length === n && !zug) c += hinweis('Karton antippen zum Einpacken', 432);
  }
  setze(L.rund, c);
  setze(L.schnitt, zug?.art === 'schnitt' && o ? svg(0, 0, 393, 659, '0 0 393 659', `<path d="M${zug.von.x} ${zug.von.y}L${zug.p.x} ${zug.p.y}" stroke="#fff" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>`) + cutter(zug.p.x + 12, zug.p.y + 12, 62) : '');
}
function schnitt(von, bis) {
  const o = fertigO(), dx = bis.x - von.x, dy = bis.y - von.y, l = Math.hypot(dx, dy); if (!o || l < 110) return;
  if (Math.abs((CX - von.x) * dy - (CY - von.y) * dx) / l > 55) return melde('Durch die Mitte schneiden', CX, CY); if (o.schnitte.length >= 5) return;
  const w = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 180; if (o.schnitte.some((a) => Math.min(Math.abs(a - w), 180 - Math.abs(a - w)) < 10)) return melde('Hier ist schon geschnitten', CX, CY);
  o.schnitte.push(w); ton('whoosh'); ton('tap3');
}
function streue(k) { const o = fertigO(); if (!o) return; if (o.extras.some((e) => e.k === k)) return melde('Ist schon drauf', CX, CY); o.extras.push({ k, teile: Array.from({ length: 7 }, (_, i) => { const w = i * 0.9 + zufall(0, 0.5), r = i === 0 ? 8 : zufall(45, 98); return { x: CX + Math.cos(w) * r, y: CY + Math.sin(w) * r, r: zufall(0, 360) }; }) }); ton('land'); ton('tomato'); }
function packe() {
  const o = fertigO(); if (!o) return; if (!o.schnitte.length) return melde('Erst schneiden', CX, CY);
  o.ort = 'box'; ton('place'); fliege(karton(70, 56, 140, 0), 140, { x: CX, y: CY }, navMitte(0), 0.3, 520);
}

// ================= 2b Zutaten schneiden
let fliegend = [], wurf = 0, bisSchimmel = 9, spur = [], zugTreffer = 0;
const KNOPF_FERTIG = [297, 562, 90, 74];
function malCut() {
  const ruf = bei('oven').some(amZiel);
  setze(L.cutSchalen, SORTEN.map((k, i) => { const n = G.vorrat[k], v = n >= MAX_VORRAT; return schale(41 + i * 73, 562, 68, 72, k, n, v ? 'Voll' : n + '/' + MAX_VORRAT, v ? '#1fa53a' : n < 2 ? '#e0242c' : '#17181c'); }).join('') + knopf('Fertig', 342, 600, 82, GELB, INK, 20, 62) + (ruf ? `<div class="puls" style="left:360px;top:552px;width:32px;height:32px">${box(0, 0, 32, 32, 'border-radius:50%;background:#1fa53a;box-shadow:0 0 0 2.5px #fff') + flame(16, 15, 22)}</div>` : '')
    + box(350, 12, 36, 36, GELB + 'border-radius:11px;box-shadow:0 0 0 2px #fff') + box(362, 22, 4, 16, 'background:#17181c;border-radius:2px') + box(370, 22, 4, 16, 'background:#17181c;border-radius:2px') + (SORTEN.every((k) => G.vorrat[k] >= MAX_VORRAT) ? txt('Alles voll!', 196, 260, 38, '#ffd84a') : ''));
}
const flugOrt = (f) => ({ x: f.x + f.vx * f.t, y: 580 - f.vy * f.t + 210 * f.t * f.t });
function cutSchritt(dt) {
  wurf -= dt;
  if (wurf <= 0) {
    wurf = zufall(0.95, 1.25); const frei = SORTEN.filter((k) => G.vorrat[k] < MAX_VORRAT), bahn = mische([70, 196, 322]);
    if (frei.length) for (let i = 0, n = wahl([2, 2, 3]); i < n; i++) { const m = --bisSchimmel < 0; if (m) bisSchimmel = Math.floor(zufall(9, 15)); const hoch = zufall(330, 500), vy = Math.sqrt(840 * hoch), x = bahn[i] + zufall(-25, 25), f = { k: m ? 'mold' : wahl(frei), x, vx: (klemme(x + zufall(-70, 70), 45, 348) - x) / (vy / 210), vy, t: -i * 0.16, dreh: zufall(-70, 70), e: null }; f.e = el(img(f.k, 0, 0, 78, 78, 'visibility:hidden;filter:drop-shadow(0 4px 5px #000a)')); L.flug.append(f.e); fliegend.push(f); }
  }
  for (const f of fliegend) { f.t += dt; const p = flugOrt(f); if (f.t > 0) { f.e.style.visibility = ''; f.e.style.transform = `translate(${p.x}px,${p.y}px) rotate(${f.dreh * f.t}deg)`; } if (f.t > 0.4 && p.y > 600) { f.weg = true; f.e.remove(); } }
  fliegend = fliegend.filter((f) => !f.weg);
  const jetzt = performance.now(); spur = spur.filter((s) => jetzt - s.z < 130); setze(L.spur, spur.length > 1 ? svg(0, 0, 393, 659, '0 0 393 659', `<path d="M${spur.map((s) => s.x.toFixed(1) + ' ' + s.y.toFixed(1)).join('L')}" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`) : '');
}
function wisch(von, bis) {
  const dx = bis.x - von.x, dy = bis.y - von.y, l = dx * dx + dy * dy; if (!l) return;
  for (const f of fliegend) {
    if (f.weg || f.t < 0) continue; const p = flugOrt(f); if (p.y > 535) continue; const s = klemme(((p.x - von.x) * dx + (p.y - von.y) * dy) / l, 0, 1); if (Math.hypot(p.x - von.x - s * dx, p.y - von.y - s * dy) > 36) continue;
    f.weg = true; f.e.remove(); const w = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (f.k === 'mold') { ton('lost'); for (const k of SORTEN) G.vorrat[k] = Math.max(0, G.vorrat[k] - 1); melde('Schimmel! Überall −1', 196, 300, '#a6f04a', 28); buehne.animate([{ filter: 'hue-rotate(70deg)' }, { filter: 'none' }], 300); continue; }
    for (const s2 of [-1, 1]) { const h = el(`<div style="left:${p.x - 39}px;top:${p.y - 39}px;width:78px;height:78px;transform:rotate(${w}deg)"><img src="${Z.src[f.k]}" style="left:0;top:0;width:78px;height:78px;transform:rotate(${-w}deg);clip-path:none"></div>`); h.style.clipPath = s2 < 0 ? 'inset(-20px -20px 50% -20px)' : 'inset(50% -20px -20px -20px)'; L.flug.append(h); h.animate([{ translate: '0 0', opacity: 1 }, { translate: `${s2 * 34}px 130px`, opacity: 0 }], { duration: 420, easing: 'ease-in' }).onfinish = () => h.remove(); }
    ton(f.k, { order: zugTreffer }); zugTreffer++; let plus = 1;
    if (zugTreffer === 2) { plus = 2; melde('Doppelt! +1', p.x, p.y - 34, '#ffd84a', 26); } else if (zugTreffer > 2) { plus = 2; melde('Dreifach! +1', p.x, p.y - 34, '#ff7ab0', 28); }
    if (G.vorrat[f.k] < MAX_VORRAT) { G.vorrat[f.k] = Math.min(MAX_VORRAT, G.vorrat[f.k] + plus); fliege(img(f.k, 17, 17, 34), 34, p, { x: 41 + SORTEN.indexOf(f.k) * 73, y: 596 }, 1, 260); }
  }
}

// ================= Bestelldetails
function malKarte() {
  const o = G.details; if (!o) return setze(L.karte, '');
  const z = zettelOrte.find((q) => q.o === o), W = o.wunsch, k = Object.keys(W.belag), GR = '#5d626b', px = klemme(z ? z.x + z.w / 2 : 196, 50, 343), strich = (y) => box(44, y, 305, 1.5, 'background:#d3d7db');
  const zeile = (l, y, ic, t) => txt(l, 46, y, 16.5, GR, 'left') + ic + txt(t, 348, y, 17, INK, 'right');
  setze(L.karte, box(0, 82, 393, 467, 'background:#0c0d10b0') + svg(px - 27, 84, 54, 36, '0 0 54 36', '<path d="M0 36L27 0L54 36Z" fill="#17181c"/>') + '<div class="plopp" style="left:0;top:0;width:393px;height:600px">' + box(24, 104, 345, 396, PAPIER + 'border-radius:16px;box-shadow:0 8px 20px #000c') + box(24, 104, 345, 60, SCHWARZ + 'border-radius:16px 16px 0 0;') + karo(24, 164, 345, 8, 4)
    + nr(o.n, FARBE[o.n], 60, 134, 36) + txt('Bestellung ' + o.n, 90, 135, 24, '#fff', 'left') + gesichtsIcon(o, 334, 134, 44) + txt('Zufriedenheit', 46, 193, 16.5, GR, 'left') + balken(176, 188, 170, 12, Math.round(o.laune * 20) / 20, o.laune > 0.45) + strich(214) + k.map((q, i) => { const x = 196 + (i - (k.length - 1) / 2) * 106; return img(q, x - 16, 249, 54) + txt('×' + W.belag[q], x + 25, 255, 20); }).join('') + strich(283)
    + zeile('Backen', 309, tacho(226, 308, 38, W.back), KROSS[W.back]) + strich(332) + zeile('Schneiden', 357, cutter(226, 357, 30), W.stueck + ' Stück') + strich(380) + zeile('Obendrauf', 405, W.extra ? extraBild(W.extra, 226, 405, 30) : '', W.extra ? EXTRA[W.extra] : 'nichts') + strich(428)
    + zeile('Liegt gerade bei', 453, { prep: img('pizza-raw', 226, 452, 42, 25), oven: flame(226, 451, 30), finish: brett(226, 452, 28), box: truckIcon(226, 452, 32) }[o.ort], { prep: 'Zubereiten', oven: 'Ofen', finish: 'Fertig', box: 'Tresen' }[o.ort]) + txt('Zum Schließen irgendwo tippen', 196, 482, 14.5, '#7d848d') + '</div>');
}

// ================= Effekte
const meldungen = [];
function melde(t, x, y, farbe = '#fff', s = 21) { const e = el(`<div class="ebene meldung">${txt(t, klemme(x, 40 + t.length * s * 0.25, 353 - t.length * s * 0.25), y, s, farbe, 'center', '-webkit-text-stroke:5px #17181c;paint-order:stroke fill')}</div>`); L.effekt.append(e); meldungen.push(e); if (meldungen.length > 3) meldungen.shift().remove(); setTimeout(() => e.remove(), 1500); }
function fliege(html, w, von, nach, k = 0.3, ms = 380) { const e = el(`<div style="left:${von.x - w / 2}px;top:${von.y - w * 0.3}px;width:${w}px;height:${w * 0.6}px">${html}</div>`); L.effekt.append(e); e.animate([{ transform: 'none' }, { transform: `translate(${(nach.x - von.x) * 0.5}px,${(nach.y - von.y) * 0.35 - 30}px) scale(${(1 + k) / 2})`, offset: 0.45 }, { transform: `translate(${nach.x - von.x}px,${nach.y - von.y}px) scale(${k})`, opacity: 0.9 }], { duration: ms, easing: 'ease-in' }).onfinish = () => { e.remove(); const i = [0, 1, 2, 3].find((q) => navMitte(q).x === nach.x && navMitte(q).y === nach.y); if (i !== undefined) pulsNav(i); }; }

// ================= Eingabe
let zug = null, letzterTipp = { was: '', zeit: 0 };
const doppelt = (was) => { const j = performance.now(), d = letzterTipp.was === was && j - letzterTipp.zeit < 420; letzterTipp = { was: d ? '' : was, zeit: j }; return d; };
const zeigeZug = () => { if (!zug?.html) return setze(L.zieh, ''); setze(L.zieh, zug.html); L.zieh.style.transform = `translate(${zug.p.x}px,${zug.p.y - (zug.finger ? 34 : 0)}px)`; };
const gehe = (i) => { if (i !== G.ansicht) ton('whoosh'); G.ansicht = i; G.details = null; meldungen.splice(0).forEach((e) => e.remove()); zug = null; zeigeZug(); male(); };
const PAUSE = [['Weiter', 250], ['geraeusch', 312], ['musik', 374], ['Feierabend', 436]];
function runter(p, finger) {
  if (phase === 'start') return (zug = { art: 'start' });
  if (phase === 'pause') { const t = PAUSE.find(([, y]) => in_(p, 76, y - 28, 240, 56))?.[0]; if (t === 'Weiter') phase = 'spiel'; if (t === 'geraeusch') speaker.toggle(); if (t === 'musik') music.toggle(); if (t === 'Feierabend') { phase = 'ende'; ton('over'); } return malMaske(); }
  if (phase === 'ende') { if (in_(p, 80, 450, 233, 64)) starte(); return; }
  if (G.schneiden) { if (in_(p, 340, 0, 53, 58)) return pausiere(); if (in_(p, ...KNOPF_FERTIG)) { G.schneiden = false; ton('whoosh'); return male(); } zugTreffer = 0; spur = [{ ...p, z: performance.now() }]; return (zug = { art: 'wisch', p, von: p }); }
  if (p.y < 82) { if (p.x < 65 && p.y > 42) return pausiere(); const z = zettelOrte.find((q) => p.x >= q.x - 2 && p.x <= q.x + q.w + 2); G.details = z && z.o !== G.details ? z.o : null; if (z) ton('tap1'); return male(); }
  if (p.y > DY - 8) return gehe(klemme(Math.floor((p.x - 3) / 96.75), 0, 3));
  if (G.details) { G.details = null; return male(); }
  if (G.ansicht === 0) tippTresen(p);
  if (G.ansicht === 2) tippOfen(p);
  if (G.ansicht === 1) {
    if (p.y > 494) { if (p.x < 200) { G.schneiden = true; fliegend.forEach((f) => f.e.remove()); fliegend = []; wurf = 0.15; ton('whoosh'); } else inDenOfen(); return male(); }
    if (p.y > 386) { const i = klemme(Math.floor((p.x - 3) / 97), 0, 3), k = SORTEN[i]; if (!G.vorrat[k]) return melde('Leer! Hol mehr Zutaten', 196, 440); if (doppelt(k)) belege(k, PX + zufall(-70, 70), PY + zufall(-30, 30)); else zug = { art: 'zutat', k, html: img(k, 0, 0, 62, 62, 'filter:drop-shadow(0 9px 6px #0008)') }; }
    else if (in_(p, 0, 84, 124, 116)) { if (doppelt('sauce')) { if (!sauce()) melde(G.brett ? 'Erst ausrollen' : 'Erst der Teig', 196, 260); } else zug = { art: 'kelle', html: img('ladle', 12, -10, 78, 74, 'filter:drop-shadow(0 8px 5px #0007)') }; }
    else if (in_(p, 272, 84, 121, 112)) { if (doppelt('teig')) legTeig(); else zug = { art: 'teig', html: img('dough-0', 0, 0, 150, 90) }; }
    else if (G.brett && G.brett.teig < 3 && in_(p, 46, 200, 300, 184)) { G.brett.teig++; ton('tap' + G.brett.teig); }
  }
  if (G.ansicht === 3) {
    if (p.y > 446) { if (p.x > 280) packe(); else { const k = Object.keys(EXTRA)[klemme(Math.floor((p.x - 5) / 90), 0, 2)]; if (!fertigO()) return; if (doppelt(k)) streue(k); else zug = { art: 'extra', k, html: [[-14, 0, 20], [14, -4, 90], [0, 12, 200]].map(([x, y, r]) => extraBild(k, x, y, 38, r)).join('') }; } }
    else if (fertigO()) zug = { art: 'schnitt', von: p };
  }
  if (zug) { zug.p = p; zug.finger = finger; zeigeZug(); } male();
}
function ziehe(p) {
  if (!zug?.p) return; const alt = zug.p; zug.p = p;
  if (zug.art === 'wisch') { wisch(alt, p); spur.push({ ...p, z: performance.now() }); return; }
  if (zug.html) { L.zieh.style.transform = `translate(${p.x}px,${p.y - (zug.finger ? 34 : 0)}px)`; const q = { x: p.x, y: p.y - (zug.finger ? 24 : 0) }; if (zug.art === 'kelle' && oval(q, PX, PY, 130, 78) && sauce()) { zug = null; zeigeZug(); male(); } }
  if (zug?.art === 'schnitt') malFertig();
}
function hoch(p) {
  const z = zug; zug = null; if (!z) return; if (z.art === 'start') return in_(p, 60, 560, 273, 90) || p.y > 230 ? starte() : null;
  zeigeZug(); const q = { x: p.x, y: p.y - (z.finger ? 24 : 0) };
  if (z.art === 'teig' && in_(q, 40, 196, 312, 190)) legTeig();
  if (z.art === 'kelle' && oval(q, PX, PY, 140, 86)) melde(!G.brett ? 'Erst der Teig' : G.brett.sauce ? 'Sauce ist schon drauf' : 'Erst ausrollen', 196, 260);
  if (z.art === 'zutat' && in_(q, 40, 196, 312, 186)) belege(z.k, q.x, q.y);
  if (z.art === 'extra' && Math.hypot(q.x - CX, q.y - CY) < 172) streue(z.k);
  if (z.art === 'schnitt') schnitt(z.von, p);
  male();
}
let zeiger = null, massstab = 1;
const punkt = (e) => { const r = buehne.getBoundingClientRect(); return { x: (e.clientX - r.left) / massstab, y: (e.clientY - r.top) / massstab }; };
addEventListener('pointerdown', (e) => { e.preventDefault(); if (zeiger !== null && zug) return; zeiger = e.pointerId; runter(punkt(e), e.pointerType !== 'mouse'); }, { passive: false });
addEventListener('pointermove', (e) => { if (e.pointerId !== zeiger) return; for (const q of e.getCoalescedEvents?.() ?? []) ziehe(punkt(q)); ziehe(punkt(e)); });
addEventListener('pointerup', (e) => { if (e.pointerId !== zeiger) return; zeiger = null; hoch(punkt(e)); });
addEventListener('pointercancel', () => { zeiger = null; zug = null; zeigeZug(); });
for (const t of ['touchstart', 'touchmove', 'contextmenu', 'dblclick', 'gesturestart']) document.addEventListener(t, (e) => e.preventDefault(), { passive: false });
addEventListener('keydown', (e) => { if (phase === 'spiel' && !G.schneiden && '1234'.includes(e.key)) gehe(+e.key - 1); if (e.key === 'Escape' && phase === 'spiel') pausiere(); });

// ================= Pause, Start, Ende
const pausiere = () => { phase = 'pause'; zug = null; zeigeZug(); malMaske(); };
function malMaske() {
  if (phase === 'spiel') return setze(L.maske, '');
  if (phase === 'start') return setze(L.maske, bild('start', 0, 0, 393, 659) + knopf('Truck öffnen', 196, 606, 220, GELB, INK, 24, 56).replace('<div', '<div class=""') + txt('Prototyp', 196, 648, 13, '#4b4f58'));
  const tafel = (t) => box(0, 0, 393, 659, 'background:#0c0d10cc') + box(40, 150, 313, phase === 'pause' ? 340 : 380, PAPIER + 'border-radius:18px;box-shadow:0 10px 30px #000') + box(40, 150, 313, 62, SCHWARZ + 'border-radius:18px 18px 0 0;') + karo(40, 212, 313, 8, 4) + txt(t, 196, 182, 28, '#ffd84a');
  if (phase === 'pause') return setze(L.maske, tafel('Pause') + PAUSE.map(([t, y], i) => knopf({ geraeusch: 'Geräusche: ' + (speaker.enabled ? 'an' : 'aus'), musik: 'Musik: ' + (music.enabled ? 'an' : 'aus') }[t] ?? t, 196, y + 4, 230, i === 0 ? GELB : i === 3 ? PINKB : 'background:linear-gradient(#f6f8f9,#c5ccd2);', i === 3 ? '#fff' : INK, 19, 48)).join(''));
  const n = G.verkauft, s = n ? G.sterne / n : 0;
  setze(L.maske, tafel('Feierabend!') + [['Verkaufte Pizzen', n], ['Eingenommen', G.geld + ' $'], ['Davon Trinkgeld', G.trinkgeld + ' $'], ['Sterne im Schnitt', n ? s.toFixed(1).replace('.', ',') + ' von 3' : 'keine']].map(([a, b], i) => txt(a, 64, 256 + i * 44, 18, '#5d626b', 'left') + txt(b, 330, 256 + i * 44, 21, INK, 'right')).join('') + knopf('Noch mal öffnen', 196, 482, 230, GELB, INK, 20, 54));
}
function starte() { G = neu(); phase = 'spiel'; baue(); male(); malMaske(); music.start(); ton('place'); window.G = G; }

// ================= Ablauf
function schritt(dt) {
  G.zeit += dt; G.naechster -= dt;
  if (G.naechster <= 0) { if (G.schlange.length < MAX_SCHLANGE) neuerKunde(); G.naechster = G.ankunft < 2 ? 9 : zufall(...ANKUNFT); }
  for (const o of G.schlange) o.laune = Math.max(0, o.laune - dt / GEDULD.wait);
  for (const o of G.auftraege) {
    o.laune = Math.max(0, o.laune - dt / (o.ort === 'box' ? GEDULD.box : GEDULD.unterwegs));
    if (o.ort === 'oven') { const v = stufeVon(o); o.back = Math.min(5, o.back + dt / STUFE); const n = stufeVon(o); if (n !== v && n === o.wunsch.back) ton('ready', { slot: o.platz }); if (n !== v && n === 4) ton('burnt'); }
  }
}
function male() {
  if (!L.tresen || !G) return;
  [L.tresen, L.prep, L.ofen, L.fertig].forEach((e, i) => e.classList.toggle('aus', G.schneiden || i !== G.ansicht)); L.cut.classList.toggle('aus', !G.schneiden); L.leisten.classList.toggle('aus', G.schneiden);
  if (G.schneiden) return malCut();
  [malTresen, malPrep, malOfen, malFertig][G.ansicht](); malOben(); malUnten(); malKarte();
}
let zuletzt = 0, seitMal = 0;
function bildwechsel(jetzt) {
  requestAnimationFrame(bildwechsel); const dt = Math.min(0.1, (jetzt - zuletzt) / 1000) * tempo; zuletzt = jetzt; if (phase !== 'spiel') return;
  schritt(dt); if (G.schneiden) cutSchritt(dt); if ((seitMal += dt) > 0.1) { seitMal = 0; male(); }
}
function passe() { const b = innerWidth, h = innerHeight; massstab = Math.min(b / 393, h / 659); buehne.style.transform = `translate(${(b - 393 * massstab) / 2}px,${(h - 659 * massstab) / 2}px) scale(${massstab})`; }
addEventListener('resize', passe); passe();
document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'spiel') pausiere(); });
audioOutput.init((c) => speaker.attach(c), (c) => music.attach(c));
G = neu(); baue(); malMaske(); music.start(); requestAnimationFrame(bildwechsel);
