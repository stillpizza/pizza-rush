// Wegwerf-Code: die Mischung aus B und C zum Ausprobieren.
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import { CSS } from './baukasten.js';
import { FELD, maleHaufen, malePizza, zufall } from './maler.js';

const BILDER = import.meta.glob('../src/images/*.svg', { eager: true, query: '?url', import: 'default' });
const bild = (name) => BILDER[`../src/images/${name}.svg`];
const [B, H] = [393, 659];
const NAMEN = { mushroom: 'Pilze', tomato: 'Tomate', cheese: 'Käse', bacon: 'Speck' };
const EXTRAS = { basil: 'Basilikum', rocket: 'Rucola', parmesan: 'Parmesan' };
const STUFEN = { light: 'Zart', classic: 'Klassisch', crisp: 'Kross', burnt: 'Verbrannt' };
const stand = { belag: ['tomato', 'cheese', 'mushroom', 'bacon'], stufe: 'raw', teile: 0, extras: [] };
const SCHNITTE = { 0: [], 4: [45, 135], 6: [30, 90, 150], 8: [22.5, 67.5, 112.5, 157.5] };
const PUNKT = Math.min(3, Math.max(2, devicePixelRatio));

/** Haufen für eine Schale, 80 mal 73 Punkte aus der Mitte der Zeichenfläche. */
function haufen(kind) {
  const rnd = zufall(kind.length * 7 + 5);
  const punkt = () => ({ x: (rnd() - 0.5) * 74, y: (rnd() - 0.5) * 66, dreh: rnd() * 6.3 });
  const spaene = kind === 'cheese' ? Array.from({ length: 170 }, () => ({ ...punkt(), lang: 6 + rnd() * 5, bogen: (rnd() - 0.5) * 7, ton: rnd() })) : [];
  const stuecke = kind === 'cheese' ? [] : Array.from({ length: kind === 'bacon' ? 26 : 18 }, () => ({ kind, ...punkt(), gross: kind === 'bacon' ? 0.95 : 1, art: Math.floor(rnd() * 3) }));
  return maleHaufen(stuecke, spaene, Math.round(FELD * PUNKT));
}

export function mischung() {
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}canvas{position:absolute;display:block}.neu{animation:neu .32s ease-out}@keyframes neu{from{opacity:0}}.wipp{animation:wipp .13s ease-out}@keyframes wipp{from{transform:scaleY(.93)}}</style>`);
  document.body.innerHTML = '<div id="feld"></div>';
  const feld = document.getElementById('feld');
  const passe = () => { const s = Math.min(innerWidth / B, innerHeight / H); feld.style.transform = `scale(${s}) translate(-50%,-50%)`; };
  addEventListener('resize', passe); passe();
  const schalen = Object.fromEntries(Object.keys(NAMEN).map((k) => [k, haufen(k)]));
  let vorher = null;

  function zeige(art = '') {
    const { belag, stufe, teile, extras } = stand;
    const roh = stufe === 'raw';
    const knopf = (id, text, x, y, b, h, klasse = '', mehr = '') => `<button id="${id}" class="${klasse}" style="left:${x}px;top:${y}px;width:${b}px;height:${h}px;${mehr}">${text}</button>`;
    let h = `<div class="leiste" style="top:0;height:82px"></div><a class="knopf" href="../" style="left:8px;top:20px;width:92px;height:42px;line-height:42px;font-size:15px">‹ Übersicht</a>
<div style="position:absolute;left:112px;top:17px;color:#fff;width:275px;font:600 20px/24px Fredoka">Mischung<div style="font:500 13px/16px Fredoka;color:#c9ced3">${roh ? 'Tipp auf die Schalen und probiere, was ein, zwei oder drei Käse ausmachen.' : 'So liegt sie an der Station „Fertig“.'}</div></div>`;
    if (roh) {
      h += `<div style="position:absolute;left:0;top:82px;width:393px;height:467px;background:linear-gradient(172deg,#eef1f3,#c9cfd4 45%,#a7afb6)"></div>
<div style="position:absolute;left:36px;top:98px;width:321px;height:262px;border-radius:12px;background:repeating-conic-gradient(#25272d 0 25%,#fdfdfb 0 50%) 0 0/20px 20px;box-shadow:0 3px 8px #0005"></div><div style="position:absolute;left:54px;top:116px;width:285px;height:226px;background:linear-gradient(#fff,#f4f1e8)"></div>
<div style="position:absolute;left:62px;top:164px;width:270px;height:164px;border-radius:50%;background:radial-gradient(closest-side,#1c0a0277 82%,#1c0a0200)"></div><div id="pizza" class="wipp" style="position:absolute;left:61px;top:100px;width:272px;height:260px;transform-origin:50% 60%"></div>`;
      Object.keys(NAMEN).forEach((kind, i) => {
        const x = 51 + 97 * i - 44, zahl = belag.filter((k) => k === kind).length;
        h += `<button class="schale" id="z-${kind}" style="left:${x}px;top:373px;width:88px;height:100px" aria-label="${NAMEN[kind]}"><img src="${bild('bowl')}" style="left:-3px;top:-3px" width="94" height="92"><span id="h-${kind}" style="position:absolute;left:5px;top:5px;width:78px;height:71px;border-radius:10px;overflow:hidden"></span><i style="position:absolute;left:5px;top:5px;width:78px;height:71px;border-radius:10px;box-shadow:0 6px 9px -2px #0008 inset"></i></button><div class="schild" style="left:${x + 10}px;top:445px;width:68px;letter-spacing:-.2px">${NAMEN[kind]}${zahl ? ` ×${zahl}` : ''}</div>`;
      });
      h += `<div style="position:absolute;left:0;top:499px;width:393px;text-align:center;font:500 14px/20px Fredoka;color:#2b2f35">${belag.length >= 8 ? 'Mehr passt nicht drauf' : ''}</div>`;
    } else {
      h += `<img src="${bild('finish')}" style="left:0;top:82px" width="393" height="467"><div id="pizza" style="position:absolute;left:46.5px;top:112px;width:300px;height:300px"></div>`;
      Object.entries(STUFEN).forEach(([s, name], i) => { h += knopf(`s-${s}`, name, 8 + i * 95.5, 449, 90, 42, s === stufe ? 'gelb' : '', 'font-size:15px'); });
      h += knopf('schnitt', teile ? `${teile} Stücke` : 'Schneiden', 8, 499, 90, 42, teile ? 'gelb' : '', 'font-size:15px');
      Object.entries(EXTRAS).forEach(([k, name], i) => { h += knopf(`e-${k}`, name, 103.5 + i * 95.5, 499, 90, 42, extras.includes(k) ? 'gelb' : '', 'font-size:15px'); });
    }
    h += `<div class="leiste" style="top:549px;height:110px"></div><div class="karo" style="top:549px"></div>`;
    h += roh ? knopf('leer', 'Abräumen', 12, 572, 178, 66, '', 'font-size:20px') + knopf('ofen', 'In den Ofen', 203, 572, 178, 66, 'rot', 'font-size:20px') : knopf('zurueck', 'Neu belegen', 12, 572, 369, 66, '', 'font-size:20px');
    feld.innerHTML = h;
    const breit = roh ? 272 : 300;
    const c = malePizza(belag, stufe, Math.round(breit * PUNKT), { extras, schnitte: SCHNITTE[teile] });
    const ort = document.getElementById('pizza');
    if (roh) {
      // Schräg von vorn: gestaucht, darunter dieselbe Form als dunklere Teigkante.
      const kante = c.cloneNode(); const k = kante.getContext('2d'); k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in';
      const g = k.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, '#e9c98c'); g.addColorStop(0.5, '#e2bd7c'); g.addColorStop(1, '#b98c50'); k.fillStyle = g; k.fillRect(0, 0, c.width, c.height);
      for (const [q, y] of [[kante, 11], [kante.cloneNode(), 6], [c, 0]]) { if (q !== kante && q !== c) q.getContext('2d').drawImage(kante, 0, 0); q.style.cssText = `left:0;top:0;width:272px;height:272px;transform:translateY(${y}px) scaleY(.6)`; ort.append(q); }
    } else {
      c.style.cssText = 'width:300px;height:300px;filter:drop-shadow(0 4px 5px #0007)';
      if (vorher && art === 'blende') { const alt = vorher; alt.style.cssText = c.style.cssText; ort.append(alt); c.className = 'neu'; } else if (art === 'ofen') c.className = 'auf';
      ort.append(c);
    }
    vorher = c;
    const bei = (id, tun, wie) => document.getElementById(id)?.addEventListener('click', () => { tun(); zeige(wie); });
    for (const kind of Object.keys(NAMEN)) {
      const q = schalen[kind]; q.style.cssText = `width:300px;height:300px;left:${39 - 150}px;top:${35 - 150}px`;
      document.getElementById(`h-${kind}`)?.append(q);
      bei(`z-${kind}`, () => { if (stand.belag.length < 8) stand.belag.push(kind); });
    }
    bei('leer', () => { stand.belag = []; });
    bei('ofen', () => { stand.stufe = 'classic'; stand.teile = 0; stand.extras = []; }, 'ofen');
    bei('zurueck', () => { stand.stufe = 'raw'; stand.teile = 0; stand.extras = []; });
    for (const s of Object.keys(STUFEN)) bei(`s-${s}`, () => { stand.stufe = s; }, 'blende');
    bei('schnitt', () => { stand.teile = { 0: 4, 4: 6, 6: 8, 8: 0 }[stand.teile]; }, 'blende');
    for (const e of Object.keys(EXTRAS)) bei(`e-${e}`, () => { stand.extras = stand.extras.includes(e) ? stand.extras.filter((k) => k !== e) : [...stand.extras, e]; }, 'blende');
    document.documentElement.dataset.stand = JSON.stringify(stand);
  }
  zeige();
}
