import { awning, baker, DEFS, E, H, hint, LABEL, oven, pizza, played, press, put, sign, steam, street, TOP, W, wheel, type What } from './gemeinsam';

const e = (part: number) => Math.round(E * part);
const signTop = Math.max(54, TOP + 52) + e(0.05);
const roof = 268 + e(0.35);
const win = { top: roof + 46, bottom: roof + 149 + e(0.3) };
const mainY = win.bottom + 46 + e(0.07);
const stripe = H - 100;
street(roof - 302);
sign(signTop, roof - signTop - 106);

const bottom = H - 40;
const shutterLines = Array.from({ length: 24 }, (_, i) => `<rect y="${i * 9}" width="345" height="9" fill="url(#steel)"/><rect y="${i * 9 + 8}" width="345" height="1" opacity=".35"/>`).join('');
put(
  `<svg width="${W}" height="${H}" style="overflow:visible">${DEFS}
  <ellipse cx="196" cy="${H - 12}" rx="200" ry="10" opacity=".45"/>
  <path d="M4 ${roof + 24}Q4 ${roof} 28 ${roof}H365Q389 ${roof} 389 ${roof + 24}V${bottom}H4Z" fill="url(#body)"/><path d="M4 ${roof + 24}Q4 ${roof} 28 ${roof}H365Q389 ${roof} 389 ${roof + 24}V${bottom}H4Z" fill="url(#side)"/>
  <path d="M26 ${roof + 8}H366" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
  <rect x="18" y="${win.top - 12}" width="357" height="${win.bottom - win.top + 14}" rx="7" fill="#08090b"/>
  <rect x="24" y="${win.top - 6}" width="345" height="${win.bottom - win.top + 6}" fill="url(#warm)"/>
  <path d="M28 ${win.top + 52}H112" stroke="#7a4a22" stroke-width="5"/>
  ${[0, 1, 2].map((i) => `<rect x="34" y="${win.top + 43 - i * 7}" width="36" height="6" rx="1" fill="${i % 2 ? '#e2321f' : '#f5efe2'}"/>`).join('')}
  <rect x="78" y="${win.top + 28}" width="11" height="22" rx="4" fill="#e2321f"/><rect x="93" y="${win.top + 24}" width="11" height="26" rx="4" fill="#3d9a4c"/>
  ${oven(318, win.bottom, 1.2)}
  <clipPath id="fenster"><rect x="24" y="${win.top - 6}" width="345" height="${win.bottom - win.top + 6}"/></clipPath><g clip-path="url(#fenster)">${baker(212, win.bottom - 26, 0.68)}</g>
  </svg>`,
  'left:0;top:0',
);
const shelf = put('', `left:0;top:${win.bottom}px`);
void pizza({ width: 132, squash: 0.42, edge: 7 }, [0, 45, 90, 135]).then((canvas) => {
  canvas.style.left = '24px';
  canvas.style.top = '-61px';
  shelf.append(canvas);
});
steam(102, win.bottom - 52, 0.8);
// Der Rollladen geht beim ersten Tipp hoch.
const shutter = put(
  `<div class="abs shutter" style="left:0;top:0"><svg width="345" height="216" style="display:block">${shutterLines}</svg></div>`,
  `left:24px;top:${win.top - 6}px;width:345px;height:${win.bottom - win.top + 6}px;overflow:hidden`,
);
shutter.style.pointerEvents = 'none';
hint((win.top + win.bottom) / 2 + 12);
put(
  `<svg width="${W}" height="${H}" style="overflow:visible">
  <rect x="10" y="${win.bottom - 1}" width="373" height="13" rx="5" fill="url(#steel)"/><path d="M14 ${win.bottom + 12}H379V${win.bottom + 20}H14Z" opacity=".35"/>
  ${awning(16, roof + 20, 361, 36, 11)}
  <rect x="4" y="${stripe}" width="385" height="16" fill="url(#taxi)"/><rect x="4" y="${stripe}" width="385" height="16" fill="url(#roll)"/>
  <rect x="98" y="${H - 42}" width="196" height="14" fill="#08090b"/>${wheel(54, H - 50, 36)}${wheel(339, H - 50, 36)}
  <rect x="106" y="${H - 52}" width="181" height="13" rx="6" fill="url(#steel)"/></svg>`,
  'left:0;top:0;pointer-events:none',
);

const style = document.createElement('style');
style.textContent = `
.shutter{transition:transform .45s ease-in}.open .shutter{transform:translateY(-102%)}
.schild{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);transition:filter .3s .25s;white-space:nowrap}
.schild:active{transform:translate(-50%,-50%) scale(.97)}
.schild>*{transition:opacity .25s .3s}
.closed .schild{pointer-events:none;filter:brightness(.42)}.closed .schild>*{opacity:0}
.haupt{height:58px;border-radius:16px;border:3px solid #e6ebee;background:linear-gradient(#5fd06f,#1f9a3c);color:#fff;font:700 22px F;text-shadow:0 1px 3px #0007;box-shadow:0 0 0 2px #0b0c0f,0 4px 6px #000a,0 0 22px #6dff8660,inset 0 2px 0 #ffffff80}
.holz{height:48px;border-radius:9px;border:2.5px solid #fff;background:linear-gradient(#fdf6e6,#dccfb4);color:#1a1b20;font:600 18px F;box-shadow:0 4px 5px #000a,inset 0 2px 0 #fff}
.kenn{height:44px;border-radius:8px;border:2.5px solid #fff;background:linear-gradient(#f6f8f9,#c5ccd2);color:#1a1b20;font:600 16px F;box-shadow:0 0 0 1.5px #17181c,0 3px 4px #0009}
.kenn:before,.kenn:after{content:'';position:absolute;top:5px;width:4px;height:4px;border-radius:2px;background:#6b7078}.kenn:before{left:7px}.kenn:after{right:7px}
`;
document.head.append(style);
function schild(what: What, look: string, x: number, y: number, width: number): void {
  const element = put(`<span>${LABEL[what]}</span>`, `left:${x}px;top:${y}px;width:${width}px`);
  element.className = `schild ${look}`;
  press(element, what);
}
const small = mainY + 61 + e(0.08);
const chains = (played ? [50, 178, 215, 343] : [84, 309])
  .map((x) => `<path d="M${x} ${mainY + 24}V${small - 20}" stroke="#aab2b9" stroke-width="3.500" stroke-dasharray="4.500 2"/>`)
  .join('');
put(`<svg width="${W}" height="${H}">${chains}</svg>`, 'left:0;top:0;pointer-events:none');
schild(played ? 'continue' : 'new', 'haupt', 196.5, mainY, 330);
if (played) {
  schild('new', 'holz', 112, small, 157);
  schild('endless', 'holz', 281, small, 157);
} else schild('endless', 'holz', 196.5, small, 260);
schild('settings', 'kenn', 196.5, H - 52, 138);
