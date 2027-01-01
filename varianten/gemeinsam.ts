// Wegwerfcode: wird nie ins Spiel übernommen.
import bold from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import semi from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2?url';
import { LANES, placeOf, type LaneName } from '../src/core/traffic';
import { view, type Angle } from '../src/pizza/canvas';
import { sideColor, type Recipe } from '../src/pizza/paint';
import { Painter } from '../src/pizza/painter';

const URLS = import.meta.glob<string>('../src/images/*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});
export const src = (name: string) => URLS[`../src/images/${name}.svg`]!;

export const W = 393;
const safeTop = () => {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;padding-top:env(safe-area-inset-top)';
  document.body.append(probe);
  const px = probe.offsetHeight;
  probe.remove();
  return px;
};

const scale = Math.min(innerWidth / W, innerHeight / 659);
/** Die Höhe passt sich dem Gerät an, die Breite bleibt. */
export const H = Math.min(860, Math.max(659, Math.round(innerHeight / scale)));
/** So viel höher als das heutige Spielfeld. */
export const E = H - 659;
export const TOP = Math.round(safeTop() / scale);
export const PX = Math.min(3, scale * devicePixelRatio);

const style = document.createElement('style');
style.textContent = `
@font-face{font-family:F;font-weight:600;src:url(${semi})}
@font-face{font-family:F;font-weight:700;src:url(${bold})}
html,body{margin:0;height:100%;background:#141519;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#stage{position:absolute;left:50%;top:0;width:${W}px;height:${H}px;overflow:hidden;transform-origin:0 0;transform:scale(${scale}) translateX(-50%);font:600 18px F,system-ui}
#stage>*,.abs{position:absolute}
.btn{position:absolute;box-sizing:border-box;height:48px;border:2.5px solid #fff;border-radius:14.5px;display:flex;align-items:center;justify-content:center;color:#1a1b20;font:600 18px F;box-shadow:0 2px 3px #0007,inset 0 2px 0 #ffffff90;transform:translate(-50%,-50%);transition:transform .08s,opacity .25s;white-space:nowrap}
.btn:active{transform:translate(-50%,-50%) scale(.96)}
.green{background:linear-gradient(#5fd06f,#1f9a3c);color:#fff;text-shadow:0 1px 2px #0006}
.light{background:linear-gradient(#f6f8f9,#c5ccd2)}
.closed .later{opacity:0;pointer-events:none}
.hint{transition:opacity .2s;position:absolute;width:100%;text-align:center;font:700 22px F;color:#1a1b20}
.open .hint{opacity:0}
.name{width:100%;text-align:center;font:700 58px/70px F;color:#fff;-webkit-text-stroke:9px #ff2f7d;paint-order:stroke fill;filter:drop-shadow(0 0 7px #ff2f7dcc)}
.tools{position:absolute;left:0;right:0;display:flex;gap:6px;padding:0 10px;z-index:9}
.tools>*{font:600 13px/30px F;padding:0 11px;border-radius:15px;background:#141519b8;color:#fff;text-decoration:none}
.toast{position:absolute;left:50%;transform:translateX(-50%);z-index:9;background:#141519ee;color:#fff;font:600 16px F;padding:12px 18px;border-radius:14px;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}
.gear{width:46px;height:46px;padding:0;border-radius:23px}
`;
document.head.append(style);

export const stage = document.createElement('div');
stage.id = 'stage';
stage.className = 'closed';
document.body.append(stage);

export function put(html: string, css = '', parent: HTMLElement = stage): HTMLElement {
  const box = document.createElement('div');
  box.className = 'abs';
  box.style.cssText = css;
  box.innerHTML = html;
  parent.append(box);
  return box;
}

const SPOTS = {
  clouds: { y: 30, scale: 0.7 },
  walkers: { y: 249, scale: 0.64 },
  walkersBack: { y: 246, scale: 0.6 },
  far: { y: 281, scale: 0.68 },
  near: { y: 311, scale: 0.88 },
};
/** Größe im Bild und Höhe des Bodens darin. */
const SIZE = { cloud: [76, 44, 30], bus: [172, 74, 64], car: [128, 68, 58], walker: [26, 53, 49], dog: [78, 53, 49] };

/** Die Straße des Spiels, `shift` nach unten gerückt. */
export function street(shift: number): void {
  put('', `left:0;top:0;width:${W}px;height:${H}px;background:url(${src('street-sky')}) 100% 0/${(H * W) / 659}px ${H}px`);
  const road = put('', `left:0;top:${shift}px;width:${W}px;height:659px`);
  put('', `left:0;top:${shift + 655}px;width:${W}px;height:300px;background:#bdb7ad`);
  const layer = (name: string) => {
    const image = new Image();
    image.src = src(name);
    image.style.cssText = 'position:absolute;left:0;top:0';
    road.append(image);
  };
  const moving: ((seconds: number) => void)[] = [];
  const lane = (name: LaneName) => {
    const spot = SPOTS[name];
    const plan: (typeof LANES)[LaneName] = LANES[name];
    const left = plan.direction < 0;
    plan.plan.forEach(([start, who], index) => {
      const walks = who.startsWith('walker');
      const kind = who === 'walker-dog' ? 'dog' : walks ? 'walker' : who === 'taxi' ? 'car' : who;
      const [w, h, ground] = SIZE[kind as keyof typeof SIZE] as [number, number, number];
      const cloud = who === 'cloud' ? index : 0;
      const size = spot.scale * (1 - cloud * 0.16);
      const file = who === 'taxi' && left ? 'taxi-left' : who;
      const images = (walks ? [`${who}-0`, `${who}-1`] : [file]).map((picture) => {
        const image = new Image();
        image.src = src(picture);
        image.style.cssText = `position:absolute;left:0;top:0;width:${w * size}px;will-change:transform`;
        road.append(image);
        return image;
      });
      const flip = left && file !== 'taxi-left' ? 'scaleX(-1)' : '';
      moving.push((seconds) => {
        const x = placeOf(plan, start, seconds);
        const step = Math.floor(seconds * 3.4 + index / 2) % 2;
        images.forEach((image, i) => {
          const seen = x !== null && (images.length === 1 || i === step);
          image.style.visibility = seen ? 'visible' : 'hidden';
          if (seen)
            image.style.transform = `translate(${x - (w * size) / 2}px,${spot.y + cloud * 9 - ground * size}px) ${flip}`;
        });
        void h;
      });
    });
  };
  lane('clouds');
  layer('skyline');
  layer('street');
  lane('walkersBack');
  lane('walkers');
  lane('far');
  const puffs = [0, 1, 2].map((i) => {
    const image = new Image();
    image.src = src('steam');
    image.style.cssText = 'position:absolute;left:331px;top:292px';
    road.append(image);
    return (seconds: number) => {
      const age = (seconds / 4.5 + i / 3) % 1;
      image.style.transform = `translate(${Math.sin(age * 5 + i) * 2}px,${-4 - age * 34}px) scale(${0.25 + age * 0.35})`;
      image.style.opacity = `${0.5 * Math.min(1, age * 5) * (1 - age)}`;
    };
  });
  lane('near');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const from = performance.now();
  const tick = () => {
    const seconds = still ? 0 : (performance.now() - from) / 1000;
    for (const move of [...moving, ...puffs]) move(seconds);
    if (!still) requestAnimationFrame(tick);
  };
  tick();
}

/** Aufsteigender Dampf über einer warmen Pizza. */
export function steam(x: number, y: number, size: number): void {
  for (let i = 0; i < 3; i++) {
    const puff = put('', `left:${x - 15 + (i - 1) * size * 24}px;top:${y}px;width:30px;height:30px;border-radius:50%;background:radial-gradient(#fff,#fff0 68%);opacity:0;pointer-events:none`);
    puff.animate(
      [
        { transform: `scale(${size * 0.5})`, opacity: 0 },
        { transform: `translate(${i % 2 ? 6 : -6}px,${-26 * size}px) scale(${size * 1.1})`, opacity: 0.4, offset: 0.35 },
        { transform: `translate(${i % 2 ? -5 : 7}px,${-66 * size}px) scale(${size * 1.9})`, opacity: 0 },
      ],
      { duration: 4200, delay: i * 1400, iterations: Infinity },
    );
  }
}

/** Das Ladenschild mit Glühbirnen, Oberkante `y`. */
export function sign(y: number, poles = 0): void {
  const bulbs = Array.from({ length: 15 }, (_, i) =>
    [18, 102].map((b) => `<circle cx="${25 + i * 21.8}" cy="${b}" r="6.5" fill="#ffc81e" opacity=".35"/><circle cx="${25 + i * 21.8}" cy="${b}" r="3.5" fill="#fff3b0"/>`).join(''),
  ).join('');
  const pole = (x: number) => `<rect x="${x}" y="110" width="8" height="${poles}" fill="url(#po)"/>`;
  put(
    `<svg width="355" height="${130 + poles}" style="overflow:visible"><defs><linearGradient id="bk" x2="0" y2="1"><stop stop-color="#34363e"/><stop offset=".4" stop-color="#1f2026"/><stop offset="1" stop-color="#141519"/></linearGradient><linearGradient id="po"><stop stop-color="#6b7079"/><stop offset="1" stop-color="#1b1c21"/></linearGradient></defs>
    ${poles ? pole(70) + pole(262) : ''}
    <rect x="1" y="4" width="353" height="118" rx="20" opacity=".35"/><rect width="355" height="120" rx="23" fill="#17181c"/><rect x="3" y="3" width="349" height="114" rx="20" fill="#dfe4e8"/><rect x="7" y="7" width="341" height="106" rx="16" fill="url(#bk)"/>${bulbs}</svg>`,
    `left:19px;top:${y}px`,
  );
  const name = put('Pizza Rush', `left:0;top:${y + 25}px`);
  name.classList.add('name');
}

const painter = new Painter(Math.max(2, PX));
const LOOK: Recipe = {
  stage: 'classic' as Recipe['stage'],
  sauced: true,
  toppings: ['cheese', 'salami', 'mushroom', 'olive', 'salami', 'pepper'],
};
/** Die gemalte Pizza aus dem Spiel, in dieser Ansicht. */
export async function pizza(angle: Angle, cuts: number[] = []): Promise<HTMLCanvasElement> {
  const recipe = { ...LOOK, cuts };
  for (;;) {
    const picture = painter.want(recipe, 'now');
    if (picture) {
      const canvas = view(picture, angle, sideColor(LOOK.stage), PX);
      canvas.style.cssText = `position:absolute;width:${canvas.width / PX}px;height:${canvas.height / PX}px`;
      return canvas;
    }
    painter.advance();
    await new Promise((next) => setTimeout(next));
  }
}

/** Der Pizzabäcker, plastisch wie die Kunden. Nullpunkt ist die Mitte des Kinns, Kopf rund 100 hoch. */
export const baker = (x: number, y: number, size: number) => `<g transform="translate(${x} ${y}) scale(${size}) translate(-80 -124)">
<path d="M14 250Q12 136 62 128H98Q148 136 146 250Z" fill="#2a2c34"/><path d="M14 250Q12 136 62 128H98Q148 136 146 250Z" fill="url(#ball)"/>
<path d="M52 250V166Q80 176 108 166V250Z" fill="#ffc81e"/><path d="M52 250V166Q80 176 108 166V250Z" fill="url(#ball)"/><path d="M54 168L60 128M106 168L100 128" stroke="#ffc81e" stroke-width="7"/>
<path d="M66 110H94V130Q80 142 66 130Z" fill="#d59a6b"/><path d="M66 120Q80 132 94 120V128Q80 138 66 128Z" opacity=".2"/>
<path d="M52 128Q80 152 108 128Q108 144 80 152Q52 144 52 128" fill="#e2321f"/>
<ellipse cx="37" cy="80" rx="8" ry="10" fill="#d59a6b"/><ellipse cx="123" cy="80" rx="8" ry="10" fill="#d59a6b"/>
<path id="kopf" d="M38 70Q38 26 80 26T122 70Q122 122 80 124Q38 122 38 70" fill="#d59a6b"/><path d="M38 70Q38 26 80 26T122 70Q122 122 80 124Q38 122 38 70" fill="url(#ball)"/>
<path d="M36 64Q32 14 80 12T124 64Q80 46 36 64" fill="#c4161c"/><path d="M36 64Q32 14 80 12T124 64Q80 46 36 64" fill="url(#ball)"/><path d="M35 66Q80 46 125 66V53Q80 34 35 53Z" fill="#ff4a3c"/><path d="M122 54l20 -8l-4 14l10 8l-26 0Z" fill="#c4161c"/>
<g fill="#fff"><circle cx="60" cy="34" r="3.500"/><circle cx="82" cy="27" r="3.500"/><circle cx="102" cy="36" r="3.500"/></g>
<ellipse cx="63" cy="80" rx="7.500" ry="9" fill="#fff"/><ellipse cx="97" cy="80" rx="7.500" ry="9" fill="#fff"/><circle cx="64" cy="79" r="5.200" fill="#1d1512"/><circle cx="98" cy="79" r="5.200" fill="#1d1512"/><circle cx="66" cy="76.500" r="1.900" fill="#fff"/><circle cx="100" cy="76.500" r="1.900" fill="#fff"/>
<path d="M53 66Q63 60 72 65M88 65Q97 60 107 66" stroke="#2b1a12" stroke-width="4.500" stroke-linecap="round" fill="none"/>
<path d="M68 109Q80 117 92 109" stroke="#6d1a1c" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M80 97Q66 90 56 101Q50 105 46 100Q52 112 66 108Q76 106 80 101Q84 106 94 108Q108 112 114 100Q110 105 104 101Q94 90 80 97" fill="#2b1a12"/><ellipse cx="80" cy="91" rx="7" ry="6" fill="#c98658"/></g>`;

export const DEFS = `<defs><radialGradient id="ball" cx=".36" cy=".26" r=".88"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1c0d14" stop-opacity=".3"/></radialGradient>
<linearGradient id="body" x2="0" y2="1"><stop stop-color="#7a7e8a"/><stop offset=".05" stop-color="#474a55"/><stop offset=".25" stop-color="#2c2e36"/><stop offset="1" stop-color="#131418"/></linearGradient>
<linearGradient id="side"><stop stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".4"/></linearGradient>
<linearGradient id="roll" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".32"/></linearGradient>
<linearGradient id="steel" x2="0" y2="1"><stop stop-color="#fbfcfd"/><stop offset=".5" stop-color="#c3cad0"/><stop offset="1" stop-color="#7b848c"/></linearGradient>
<linearGradient id="glass" x2="1" y2="1"><stop stop-color="#e8f7ff"/><stop offset=".5" stop-color="#8fc4de"/><stop offset="1" stop-color="#4f86a6"/></linearGradient>
<radialGradient id="warm" cx=".5" cy=".2" r=".9"><stop stop-color="#fff0c0"/><stop offset=".5" stop-color="#f6bd66"/><stop offset="1" stop-color="#a8602a"/></radialGradient>
<radialGradient id="tyre"><stop offset=".55" stop-color="#0c0d10"/><stop offset=".8" stop-color="#3a3d45"/><stop offset="1" stop-color="#0f1013"/></radialGradient>
<radialGradient id="rim" cx=".36" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#b6bec5"/><stop offset="1" stop-color="#626a72"/></radialGradient>
<radialGradient id="fire" cy=".9"><stop stop-color="#fff3a0"/><stop offset=".45" stop-color="#ff9a2a"/><stop offset="1" stop-color="#c8330c"/></radialGradient>
<pattern id="taxi" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#ffc81e"/><rect width="8" height="8" fill="#17181c"/><rect x="8" y="8" width="8" height="8" fill="#17181c"/></pattern></defs>`;

/** Gewölbte Markise, `w` breit, `n` Streifen. */
export const awning = (x: number, y: number, w: number, h: number, n: number) => {
  const s = w / n;
  const strips = Array.from({ length: n }, (_, i) => {
    const a = x + i * s;
    const low = (v: number) => x + w / 2 + (v - x - w / 2) * 1.06;
    return `<path d="M${a} ${y}H${a + s}L${low(a + s)} ${y + h}a${s * 0.53} ${s * 0.32} 0 0 1 ${-s * 1.06} 0Z" fill="${i % 2 ? '#22242a' : '#ffc81e'}"/>`;
  }).join('');
  return `<path d="M${x - 4} ${y + h}H${x + w + 4}V${y + h + 20}H${x - 4}Z" opacity=".28"/>${strips}<path d="M${x} ${y}H${x + w}L${x + w * 1.03} ${y + h}H${x - w * 0.03}Z" fill="url(#roll)"/>`;
};
export const wheel = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#08090b"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#tyre)"/><circle cx="${x}" cy="${y}" r="${r * 0.58}" fill="url(#rim)"/><circle cx="${x}" cy="${y}" r="${r * 0.22}" fill="#4b4f58"/>${[0, 72, 144, 216, 288].map((t) => `<circle cx="${x + Math.sin((t * Math.PI) / 180) * r * 0.4}" cy="${y - Math.cos((t * Math.PI) / 180) * r * 0.4}" r="${r * 0.06}" fill="#4b4f58"/>`).join('')}`;
export const oven = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 0V-42Q-36 -76 0 -76T36 -42V0Z" fill="#8c3b22"/><path d="M-36 0V-42Q-36 -76 0 -76T36 -42V0Z" fill="url(#ball)"/><path d="M-24 0V-36Q-24 -58 0 -58T24 -36V0Z" fill="#1b0f0b"/><path d="M-20 0Q-24 -22 -10 -32Q-10 -20 -3 -24Q-4 -42 6 -48Q6 -34 14 -28Q24 -16 20 0Z" fill="url(#fire)"/></g>`;

/** Der ganze Truck, 384 breit, Boden bei 246. */
export const truck = () => `<svg width="384" height="262" viewBox="0 0 384 262" style="overflow:visible">${DEFS}
<ellipse cx="192" cy="247" rx="188" ry="11" opacity=".4"/>
<rect x="222" y="8" width="34" height="20" rx="4" fill="url(#steel)"/><rect x="216" y="3" width="46" height="8" rx="4" fill="url(#steel)"/>
<path d="M8 44Q8 22 30 22H274Q296 22 298 42V226H8Z" fill="url(#body)"/><path d="M8 44Q8 22 30 22H274Q296 22 298 42V226H8Z" fill="url(#side)"/>
<path d="M296 78H330Q344 78 350 92L362 138Q378 142 378 158V226H296Z" fill="url(#body)"/><path d="M296 78H330Q344 78 350 92L362 138Q378 142 378 158V226H296Z" fill="url(#side)"/>
<path d="M306 90H328Q337 90 340 98L350 138H306Z" fill="url(#glass)"/><path d="M312 134L326 93M320 134L332 100" stroke="#fff" stroke-width="4" opacity=".55"/>
<path d="M302 86V214H356" stroke="#0b0c0f" stroke-width="1.500" fill="none"/><rect x="308" y="152" width="16" height="4.500" rx="2" fill="url(#steel)"/>
<rect x="8" y="178" width="370" height="16" fill="url(#taxi)"/><rect x="8" y="178" width="370" height="16" fill="url(#roll)"/>
<path d="M24 30H276" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
<rect x="24" y="62" width="176" height="92" rx="6" fill="#08090b"/><rect x="29" y="66" width="166" height="86" fill="url(#warm)"/>
<path d="M29 104H84" stroke="#7a4a22" stroke-width="4"/><g><rect x="34" y="92" width="22" height="5" rx="1" fill="#f5efe2"/><rect x="34" y="97" width="22" height="5" rx="1" fill="#e2321f"/><rect x="61" y="88" width="9" height="14" rx="3" fill="#e2321f"/><rect x="72" y="86" width="9" height="16" rx="3" fill="#3d9a4c"/></g>
<clipPath id="luke"><rect x="29" y="66" width="166" height="86"/></clipPath>${oven(168, 152, 0.84)}<g clip-path="url(#luke)">${baker(113, 138, 0.47)}</g>
<rect x="14" y="150" width="196" height="11" rx="4" fill="url(#steel)"/><path d="M18 161H206V168H18Z" opacity=".35"/>
${awning(20, 48, 184, 30, 9)}
<path d="M216 84h72v44a5 5 0 0 1 -5 5h-62a5 5 0 0 1 -5 -5Z" fill="#dfe4e8"/><rect x="219" y="84" width="66" height="46" rx="3" fill="#1c2b25"/><path d="M228 95H262M228 105H274M228 115H254M228 123H268" stroke="#e9efe9" stroke-width="2.500" stroke-linecap="round" opacity=".8"/>
<rect x="102" y="216" width="176" height="11" fill="#08090b"/>${wheel(72, 220, 26)}${wheel(314, 220, 26)}
<rect x="364" y="156" width="14" height="14" rx="5" fill="#fff6c8"/><rect x="354" y="208" width="30" height="12" rx="5" fill="url(#steel)"/><rect x="0" y="208" width="30" height="12" rx="5" fill="url(#steel)"/><rect x="8" y="160" width="7" height="13" rx="2" fill="#ff3b30"/></svg>`;

export const customer = (n: number, x: number, feet: number, size: number) =>
  put(`<img src="${src(`customer-${n}`)}" width="${128 * size}">`, `left:${x - 64 * size}px;top:${feet - 211 * size}px`);

export type What = 'continue' | 'new' | 'endless' | 'settings';
const GOES = {
  continue: 'Weiter zur Karte',
  new: 'Ein neues Spiel beginnt',
  endless: 'Das endlose Spiel beginnt',
  settings: 'Die Einstellungen öffnen sich',
};
export const LABEL = { continue: 'Story fortsetzen', new: 'Neues Spiel', endless: 'Endloses Spiel', settings: 'Einstellungen' };
const toast = put('', `top:${H * 0.45}px`);
toast.className = 'toast';
let gone = 0;
export function press(element: HTMLElement, what: What): void {
  element.addEventListener('click', (event) => {
    event.stopPropagation();
    toast.textContent = GOES[what];
    toast.style.opacity = '1';
    clearTimeout(gone);
    gone = window.setTimeout(() => (toast.style.opacity = '0'), 1300);
  });
}
export function button(what: What, look: 'green' | 'light', x: number, y: number, width: number): void {
  const element = put(LABEL[what], `left:${x}px;top:${y}px;width:${width}px`);
  element.className = `btn later ${look}`;
  press(element, what);
}
/** Zahnrad oben rechts. */
export function gear(): void {
  const teeth = Array.from({ length: 8 }, (_, i) => `<rect x="-3" y="-12.500" width="6" height="7" rx="1.500" transform="rotate(${i * 45})"/>`).join('');
  const element = put(
    `<svg width="28" height="28" viewBox="-14 -14 28 28" fill="#1a1b20">${teeth}<path fill-rule="evenodd" d="M0 -9a9 9 0 1 0 .01 0ZM0 -3.800a3.800 3.800 0 1 1 -.01 0Z"/></svg>`,
    `left:${W - 33}px;top:${TOP + 31}px`,
  );
  element.className = 'btn light gear later';
  element.style.borderRadius = '23px';
  press(element, 'settings');
}

/** Ob es schon Sterne gibt. */
export const played = new URLSearchParams(location.search).get('start') !== 'neu';
const tools = put(
  `<a href="../index.html">‹ Zurück</a><a href="?start=${played ? 'neu' : 'sterne'}&offen=1">${played ? 'Mit Sternen' : 'Erstes Mal'} ⇄</a>`,
  `top:${TOP + 10}px`,
);
tools.className = 'tools';
tools.style.right = '60px';

export const hint = (y: number) => (put('Tippen zum Öffnen', `top:${y - 14}px`).className = 'hint');
const open = () => (stage.className = 'open');
stage.addEventListener('click', open);
if (new URLSearchParams(location.search).has('offen')) setTimeout(open, 50);
