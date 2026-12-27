// Wegwerf-Code für /varianten: Belegen, Backen, Schneiden, je Variante gleich bis auf den Stil.
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import { raspel, seite, stueck, ZUTATEN, zufall } from './zeichnen.js';
import { pizza, STILE } from './stile.js';
import { malePizza } from './maler.js';

const BILDER = import.meta.glob('../src/images/*.svg', { eager: true, query: '?url', import: 'default' });
const bild = (name) => BILDER[`../src/images/${name}.svg`];
const [B, H] = [393, 659];
const MAX = 8;
const NAMEN = { mushroom: 'Pilze', tomato: 'Tomate', cheese: 'Käse', bacon: 'Speck' };

const gemerkt = () => { try { return JSON.parse(sessionStorage.pizza); } catch { return null; } };
const stand = gemerkt() ?? { belag: ['tomato', 'cheese', 'mushroom', 'bacon'], stufe: 'raw', geschnitten: false, gruen: false };
const merke = () => { try { sessionStorage.pizza = JSON.stringify(stand); } catch { /* dann eben nicht */ } };

export const CSS = `*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:#141519;font-family:Fredoka,sans-serif;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#feld{position:absolute;left:50%;top:50%;width:${B}px;height:${H}px;transform-origin:0 0;overflow:hidden}
#feld svg,#feld img{position:absolute;display:block}
button,a.knopf{position:absolute;border:0;font:600 17px Fredoka,sans-serif;border-radius:15px;cursor:pointer;color:#17181c;background:linear-gradient(#f6f8f9,#c5ccd2);box-shadow:0 0 0 2px #fff inset,0 3px 6px #0005;text-align:center;text-decoration:none;padding:0;touch-action:manipulation}
button.gelb{background:linear-gradient(#ffdc5c,#f7ae08)}button.rot{background:linear-gradient(#ff5a5a,#c3122c);color:#fff}button:disabled{opacity:.45}
button.schale{background:none;box-shadow:none;border-radius:14px}
.schild{position:absolute;background:#17181c;color:#fff;border:2px solid #fff;border-radius:10px;font:600 13px/20px Fredoka;text-align:center;pointer-events:none}
.leiste{position:absolute;left:0;width:${B}px;background:#17181c}
.karo{position:absolute;left:0;width:${B}px;height:8px;background:repeating-conic-gradient(#ffc81e 0 25%,#17181c 0 50%) 0 0/8px 8px}
.nav{display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}.nav b{font-size:25px}.nav span{font-size:14px}
.fall{animation:fall .26s cubic-bezier(.3,0,.5,1) backwards;transform-origin:0 0}@keyframes fall{from{transform:translateY(-34px) scale(1.5);opacity:0}}
.auf{animation:auf .3s ease-out}@keyframes auf{from{transform:scale(.86);opacity:0}}`;

/** Haufen geschnittener Zutaten in einer Schale. */
function haufen(kind) {
  const rnd = zufall(kind.length * 7 + 3);
  const punkt = () => ({ x: 8 + rnd() * 62, y: 10 + rnd() * 52, dreh: rnd() * 360, seed: Math.floor(rnd() * 999) });
  const innen = kind === 'cheese'
    ? raspel(Array.from({ length: 95 }, punkt), 1)
    : Array.from({ length: kind === 'bacon' ? 34 : 15 }, punkt).sort((a, b) => a.y - b.y).map((p) => stueck(kind, 'raw', { ...p, gross: kind === 'bacon' ? 0.72 : 0.92 })).join('');
  return `<svg width="78" height="71" viewBox="0 0 78 71" style="left:5px;top:5px;border-radius:10px;overflow:hidden">${innen}</svg>`;
}

function basilikum() {
  const rnd = zufall(12);
  return Array.from({ length: 7 }, (_, i) => {
    const a = i * 2.4 + 0.4; const q = i === 0 ? 10 : 45 + rnd() * 45;
    return `<g transform="translate(${Math.cos(a) * q} ${Math.sin(a) * q}) rotate(${rnd() * 360}) scale(.95)"><path d="M-20 0C-14 -15 8 -17 22 0C8 17 -14 15 -20 0Z" transform="translate(1 4)" fill="#200" opacity=".3"/><path d="M-20 0C-14 -15 8 -17 22 0C8 17 -14 15 -20 0Z" fill="#3b9a35"/><path d="M-18 -1C-10 -13 8 -14 20 -1C8 -5 -8 -4 -18 -1Z" fill="#7fce58"/><path d="M-20 0Q0 2 20 0" stroke="#246b22" stroke-width="1.3" fill="none"/></g>`;
  }).join('');
}
const schnitte = () => [30, 90, 150].map((g) => `<g transform="rotate(${g})"><rect x="-3" y="-145" width="6" height="290" rx="3" fill="#4a1408" opacity=".9"/><rect x="1.6" y="-143" width="1.6" height="286" fill="#ffe9b0" opacity=".75"/></g>`).join('');

export function starte(stil) {
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  document.body.innerHTML = '<div id="feld"></div>';
  const feld = document.getElementById('feld');
  const passe = () => { const s = Math.min(innerWidth / B, innerHeight / H); feld.style.transform = `scale(${s}) translate(-50%,-50%)`; };
  addEventListener('resize', passe); passe();
  const bei = (id, tun) => { const e = document.getElementById(id); if (e) e.addEventListener('click', tun); };

  function zeige(neu = -1, auftritt = false) {
    merke();
    const { belag, stufe } = stand;
    const roh = stufe === 'raw';
    let h = `<div class="leiste" style="top:0;height:82px"></div><a class="knopf" href="../" style="left:8px;top:20px;width:92px;height:42px;line-height:42px;font-size:15px">‹ Übersicht</a>
<div style="position:absolute;left:112px;top:17px;color:#fff;width:275px;font:600 20px/24px Fredoka">${STILE[stil].name}<div style="font:500 13px/16px Fredoka;color:#c9ced3">${STILE[stil].satz}</div></div>`;
    if (roh) {
      h += `<div style="position:absolute;left:0;top:82px;width:393px;height:467px;background:linear-gradient(172deg,#eef1f3,#c9cfd4 45%,#a7afb6)"></div>
<div style="position:absolute;left:36px;top:98px;width:321px;height:262px;border-radius:12px;background:repeating-conic-gradient(#25272d 0 25%,#fdfdfb 0 50%) 0 0/20px 20px;box-shadow:0 3px 8px #0005"></div><div style="position:absolute;left:54px;top:116px;width:285px;height:226px;background:linear-gradient(#fff,#f4f1e8)"></div>
<svg width="393" height="300" viewBox="0 82 393 300" style="left:0;top:82px;overflow:visible"><g transform="translate(196.5 226)"><ellipse cy="17" rx="134" ry="88" fill="#1c0a02" opacity=".16"/><ellipse cy="9" rx="126.5" ry="85" fill="${seite('raw')}"/><g transform="scale(.86 .58)">${pizza(stil, belag, 'raw', neu)}</g></g></svg>`;
      ZUTATEN.forEach((kind, i) => {
        const x = 51 + 97 * i - 44;
        const zahl = belag.filter((k) => k === kind).length;
        h += `<button class="schale" id="z-${kind}" style="left:${x}px;top:373px;width:88px;height:100px" aria-label="${NAMEN[kind]}"><img src="${bild('bowl')}" style="left:-3px;top:-3px" width="94" height="92">${haufen(kind)}<i style="position:absolute;left:5px;top:5px;width:78px;height:71px;border-radius:10px;box-shadow:0 6px 9px -2px #0008 inset"></i></button><div class="schild" style="left:${x + 10}px;top:445px;width:68px;letter-spacing:-.2px">${NAMEN[kind]}${zahl ? ` ×${zahl}` : ''}</div>`;
      });
      h += `<button id="leer" style="left:16px;top:495px;width:176px;height:46px" ${belag.length ? '' : 'disabled'}>Abräumen</button><button id="ofen" class="rot" style="left:205px;top:495px;width:176px;height:46px" ${belag.length ? '' : 'disabled'}>In den Ofen</button>`;
    } else {
      h += `<img src="${bild('finish')}" style="left:0;top:82px" width="393" height="467"><svg width="393" height="360" viewBox="0 82 393 360" style="left:0;top:82px"><g transform="translate(196.5 262)"><g class="${auftritt ? 'auf' : ''}">${pizza(stil, belag, stufe)}${stand.gruen ? basilikum() : ''}${stand.geschnitten ? schnitte() : ''}</g></g></svg>`;
      [['light', 'Zart'], ['classic', 'Klassisch'], ['crisp', 'Kross']].forEach(([s, name], i) => { h += `<button id="s-${s}" class="${s === stufe ? 'gelb' : ''}" style="left:${8 + i * 128}px;top:449px;width:121px;height:42px">${name}</button>`; });
      h += `<button id="zurueck" style="left:8px;top:499px;width:121px;height:42px">Neu belegen</button><button id="schnitt" class="${stand.geschnitten ? 'gelb' : ''}" style="left:136px;top:499px;width:121px;height:42px">Schneiden</button><button id="gruen" class="${stand.gruen ? 'gelb' : ''}" style="left:264px;top:499px;width:121px;height:42px">Basilikum</button>`;
    }
    h += `<div class="leiste" style="top:549px;height:110px"></div><div class="karo" style="top:549px"></div>`;
    Object.entries(STILE).forEach(([k, { name }], i) => { h += `<button id="v-${k}" class="nav ${k === stil ? 'gelb' : ''}" style="left:${7 + i * 128}px;top:${k === stil ? 563 : 567}px;width:123px;height:${k === stil ? 88 : 80}px"><b>${k.toUpperCase()}</b><span>${name}</span></button>`; });
    feld.innerHTML = h;
    for (const kind of ZUTATEN) bei(`z-${kind}`, () => { if (stand.belag.length >= MAX) return; stand.belag.push(kind); zeige(stand.belag.length - 1); });
    bei('leer', () => { stand.belag = []; zeige(); });
    bei('ofen', () => { stand.stufe = 'classic'; stand.geschnitten = stand.gruen = false; zeige(-1, true); });
    bei('zurueck', () => { stand.stufe = 'raw'; zeige(); });
    for (const s of ['light', 'classic', 'crisp']) bei(`s-${s}`, () => { stand.stufe = s; zeige(); });
    bei('schnitt', () => { stand.geschnitten = !stand.geschnitten; zeige(); });
    bei('gruen', () => { stand.gruen = !stand.gruen; zeige(); });
    for (const k of Object.keys(STILE)) bei(`v-${k}`, () => { if (k === stil) return; merke(); location.replace(`../${k}/`); });
    document.documentElement.dataset.stand = JSON.stringify(stand);
  }
  zeige();
}

/** Startseite: dieselbe Pizza in allen drei Stilen. */
export function uebersicht() {
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}html,body{overflow:auto;height:auto}main{max-width:430px;margin:0 auto;padding:12px 12px 16px;color:#fff}h1{font:600 21px/26px Fredoka;margin:0 0 4px}p{font:500 14px/19px Fredoka;color:#c9ced3;margin:0 0 10px}a.karte{display:flex;align-items:center;gap:12px;background:linear-gradient(#fff,#f1efe6);border-radius:18px;padding:7px 10px;margin-bottom:9px;color:#17181c;text-decoration:none}a.karte svg{flex:0 0 146px}a.karte b{font:600 21px/25px Fredoka;display:block}a.karte span{font:500 14.5px/19px Fredoka;color:#4b525a}</style>`);
  const belag = ['tomato', 'cheese', 'mushroom', 'bacon'];
  document.body.innerHTML = `<main><h1>So soll die Pizza aussehen</h1><p>Die Mischung aus B und C. Leg eine, zwei oder drei Portionen Käse auf und vergleiche.</p><a class="karte" id="mix" href="mischung/"><div style="flex:0 0 190px;height:190px"></div><div><b>Mischung</b><span>Belegen, backen, schneiden, Extras.</span></div></a><p>Zum Vergleich die erste Runde:</p>${Object.entries(STILE).map(([k, { name, satz }]) => `<a class="karte" href="${k}/"><svg width="146" height="146" viewBox="-150 -150 300 300">${pizza(k, belag, 'classic', -1, k)}</svg><div><b>${k.toUpperCase()}: ${name}</b><span>${satz}</span></div></a>`).join('')}</main>`;
  const bild = malePizza(['tomato', 'cheese', 'mushroom', 'bacon', 'cheese'], 'classic', 570, { extras: ['basil'] });
  bild.style.cssText = 'width:200px;height:200px;margin:-5px';
  document.querySelector('#mix div').append(bild);
}
