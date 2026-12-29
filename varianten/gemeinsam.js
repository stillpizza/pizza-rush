// Wegwerf-Prototyp: alles, was in den drei Varianten gleich ist.
import startSvg from '../src/images/start.svg?raw';
import bold from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import semi from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2?url';

const urls = import.meta.glob('../src/images/*.svg', { eager: true, query: '?url', import: 'default' });
const url = (name) => urls[`../src/images/${name}.svg`];

export const DAYS = [
  ['Montag', 'Vor dem Deli', 5, 'Neu: die ersten Zutaten', ['tomato', 'cheese', 'salami', 'mushroom']],
  ['Dienstag', 'Am Waschsalon', 6, 'Neu: mehr Belag', ['bacon', 'onion', 'pepper']],
  ['Mittwoch', 'Am Skatepark', 6, 'Neu: Öle und Gewürze', ['chili-oil', 'garlic-oil', 'chili', 'oregano']],
  ['Donnerstag', 'Vor der Feuerwache', 7, 'Neu: Mais und Oliven', ['corn', 'olive']],
  ['Freitag', 'Am Plattenladen', 8, 'Neu: mehr Gemüse', ['broccoli', 'eggplant']],
  ['Samstag', 'Auf dem Flohmarkt', 8, 'Neu: zweiter Käse', ['mozzarella']],
  ['Sonntag', 'Unter der Brücke', 10, 'Alles, was du gelernt hast', ['tomato', 'mozzarella', 'corn', 'chili-oil']],
].map(([weekday, place, customers, news, items], i) => ({ id: `1.${i + 1}`, weekday, place, customers, news, items }));
const goals = (n) => [2 * n, Math.round(3.5 * n), 5 * n];

// So sieht man gleich alle Zustände: geschafft, offen, noch zu.
export const stars = [3, 2, null, null, null, null, null];
if (new URLSearchParams(location.search).has('alle')) stars.fill(3);
export const isOpen = (i) => i === 0 || stars[i - 1] > 0;
export const nextDay = () => Math.max(0, stars.findIndex((s) => !s));

export const T = (x, y, s, size, fill, o = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" dominant-baseline="central" ${o}>${s}</text>`;
export const LEFT = 'style="text-anchor:start"';
export const RIGHT = 'style="text-anchor:end"';
export const BOLD = 'font-weight="700"';
export const star = (x, y, r, on) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.52 : r;
    d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1);
  }
  return `<path d="${d}Z" fill="${on ? 'url(#k-gold)' : '#b9bfc6'}" stroke="${on ? '#e89a00' : '#a4abb3'}" stroke-width="${r * 0.16}" stroke-linejoin="round"/>`;
};
export const starRow = (x, y, r, count, gap = r * 2.3) => [0, 1, 2].map((k) => star(x + (k - 1) * gap, y, r, k < count)).join('');
export const button = (look, x, y, w, s, tap) =>
  `<g data-tap="${tap}" style="cursor:pointer"><rect x="${x - w / 2}" y="${y - 23}" width="${w}" height="50" rx="16" fill="#000" opacity=".25"/><rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="50" rx="16" fill="url(#k-${look})" stroke="#fff" stroke-width="2.5"/>${T(x, y - 1, s, 18, look === 'green' ? '#fff' : '#1a1b20')}</g>`;

// Der Food Truck vom Startbildschirm, 364 x 250 groß, fährt nach rechts.
const from = startSvg.indexOf('<g transform="translate(10 268)">');
const TRUCK = startSvg.slice(from, startSvg.indexOf('<g transform="translate(110.4 434.5)')).replace('translate(10 268)', 'translate(0 0)');
const DEFS = startSvg.match(/<defs>.*?<\/defs>/s)[0];
/** Mitte unten bei 0, 0. */
export const truck = (width) => `<g transform="scale(${width / 364}) translate(-182 -243)">${TRUCK}</g>`;

const defs = `${DEFS}<defs>
<linearGradient id="k-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ffb400"/></linearGradient>
<linearGradient id="k-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd06f"/><stop offset="1" stop-color="#1f9a3c"/></linearGradient>
<linearGradient id="k-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f8f9"/><stop offset="1" stop-color="#c5ccd2"/></linearGradient>
<linearGradient id="k-yellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe06a"/><stop offset=".45" stop-color="#ffc81e"/><stop offset="1" stop-color="#f5a000"/></linearGradient>
<linearGradient id="k-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f4f1e8"/></linearGradient>
<linearGradient id="k-black" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34363e"/><stop offset="1" stop-color="#141519"/></linearGradient>
<linearGradient id="k-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57b4ea"/><stop offset="1" stop-color="#2f8fd0"/></linearGradient>
<radialGradient id="k-tree" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9be07a"/><stop offset="1" stop-color="#2f8f45"/></radialGradient>
<linearGradient id="k-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
<pattern id="k-taxi" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#ffc81e"/><rect width="6" height="6" fill="#17181c"/><rect x="6" y="6" width="6" height="6" fill="#17181c"/></pattern>
</defs>`;

export const header = () => {
  const total = stars.reduce((sum, s) => sum + (s ?? 0), 0);
  return `<rect width="393" height="66" fill="url(#k-black)"/><rect y="64" width="393" height="8" fill="url(#k-taxi)"/>
    <g data-tap="back" style="cursor:pointer"><rect width="58" height="66" fill="#000" fill-opacity="0"/><path d="M33 22L21 34L33 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${T(58, 23, 'Woche 1', 14, '#ffd84a', LEFT)}${T(58, 45, 'Brooklyn', 24, '#fff', `${LEFT} ${BOLD}`)}${star(312, 34, 13, true)}${T(376, 35, `${total}/21`, 20, '#fff', RIGHT)}`;
};

const dim = '<rect data-tap="nothing" width="393" height="659" fill="#000" opacity=".62"/>';
const panel = (y, h) => `<rect x="24" y="${y + 5}" width="345" height="${h}" rx="24" fill="#000" opacity=".3"/><rect x="24" y="${y}" width="345" height="${h}" rx="24" fill="url(#k-paper)" stroke="#ffc81e" stroke-width="4"/>`;

const card = (i) => {
  const { id, weekday, place, customers, news, items } = DAYS[i];
  let s = dim + panel(170, 446);
  s += T(196, 206, `Tag ${id} · ${weekday}`, 17, '#6b7078') + T(196, 238, place, 28, '#1a1b20', BOLD) + T(196, 273, `${customers} Kunden`, 19, '#1a1b20');
  s += `<rect x="46" y="296" width="301" height="104" rx="16" fill="#e6ecef"/>${T(196, 317, news, 17, '#1a1b20')}`;
  items.forEach((name, k) => (s += `<image href="${url(name)}" x="${196 + (k - (items.length - 1) / 2) * 66 - 27}" y="332" width="54" height="58"/>`));
  goals(customers).forEach((goal, k) => {
    const x = 92 + k * 104;
    for (let j = 0; j <= k; j++) s += star(x + (j - k / 2) * 19, 428, 9, true);
    s += T(x, 454, `${goal} $`, 21, '#1a1b20');
  });
  s += T(196, 480, 'Gewinn', 14, '#6b7078');
  if (stars[i]) s += T(196, 512, `Bisher ${stars[i]} ${stars[i] > 1 ? 'Sterne' : 'Stern'}`, 16, '#6b7078');
  return s + button('light', 106, 570, 124, 'Zurück', 'close') + button('green', 260, 570, 168, 'Losfahren', `drive:${i}`);
};

const result = (i) => {
  let s = dim + panel(190, 300) + T(196, 226, 'Nur im Prototyp', 15, '#6b7078') + T(196, 258, 'Wie lief der Tag?', 27, '#1a1b20', BOLD);
  [3, 2, 1, 0].forEach((n, k) => {
    const y = 310 + k * 45;
    s += `<g data-tap="result:${i}:${n}" style="cursor:pointer"><rect x="60" y="${y - 19}" width="273" height="38" rx="12" fill="#e6ecef"/>${n ? starRow(196, y, 11, n, 28) : T(196, y, 'Nicht geschafft', 17, '#1a1b20')}</g>`;
  });
  return s;
};

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Ruft step mit 0 bis 1 auf, weich beschleunigt. */
export const animate = (ms, step) =>
  new Promise((resolve) => {
    const begin = performance.now();
    const frame = (now) => {
      const t = Math.min(1, Math.max(0, (now - begin) / ms));
      step(t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });

/** view: { render(svg), drive(i), done?(i), tap?(name) } */
export async function mount(view) {
  const fonts = [new FontFace('Fredoka', `url(${semi})`, { weight: '600' }), new FontFace('Fredoka', `url(${bold})`, { weight: '700' })];
  await Promise.all(fonts.map(async (font) => document.fonts.add(await font.load())));
  document.head.insertAdjacentHTML('beforeend', `<style>
    html,body{margin:0;height:100%;background:#17181c;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
    svg.root{display:block;width:100%;height:100dvh;font-family:Fredoka;font-weight:600}
    @keyframes k-pulse{50%{opacity:.15}} .pulse{animation:k-pulse 1.4s infinite}
  </style>`);
  document.body.innerHTML = `<svg class="root" viewBox="0 0 393 659">${defs}<g clip-path="inset(0)"><svg width="393" height="659"><g id="map"></g><g id="head"></g><g id="note" pointer-events="none"></g><g id="top"></g></svg></g></svg>`;
  const $ = (id) => document.getElementById(id);
  const top = (html) => ($('top').innerHTML = html);
  const head = () => ($('head').innerHTML = header());
  let busy = false;
  let timer = 0;
  const note = (text) => {
    clearTimeout(timer);
    const width = text.length * 9.5 + 40;
    $('note').innerHTML = `<rect x="${196 - width / 2}" y="82" width="${width}" height="38" rx="14" fill="#141519" opacity=".92"/>${T(196, 101.5, text, 17, '#fff')}`;
    timer = setTimeout(() => ($('note').innerHTML = ''), 1600);
  };
  view.render($('map'));
  head();
  const act = async (name) => {
    const [what, a, b] = name.split(':');
    const i = Number(a);
    if (what === 'back') location.href = '../index.html';
    if (what === 'day') {
      if (isOpen(i)) top(card(i));
      else note(`Erst ${DAYS[i - 1].id} schaffen`);
    }
    if (what === 'close') top('');
    if (what === 'drive') {
      top('');
      busy = true;
      await view.drive(i);
      await wait(350);
      busy = false;
      top(result(i));
    }
    if (what === 'result') {
      stars[i] = Math.max(stars[i] ?? 0, Number(b));
      top('');
      head();
      view.render($('map'));
      if (Number(b) === 0) note('Nicht geschafft, noch einmal');
      else if (i === 6) note('Woche 2 ist offen');
    }
    view.tap?.(name);
  };
  let down = null;
  addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, moved: false };
    if (!busy && !$('top').innerHTML) view.press?.(e);
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.moved = true;
    if (!busy && !$('top').innerHTML) view.move?.(e.clientX - down.x);
  });
  addEventListener('pointerup', (e) => {
    const tap = down && !down.moved && !busy;
    if (down?.moved && !busy && !$('top').innerHTML) view.release?.(e.clientX - down.x);
    down = null;
    const hit = tap && document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-tap]');
    if (hit) void act(hit.dataset.tap);
  });
  addEventListener('pointercancel', () => {
    if (down) view.release?.(0);
    down = null;
  });
  document.documentElement.dataset.ready = 'true';
}

