import { button, customer, E, gear, H, hint, pizza, played, put, sign, stage, steam, street, TOP, truck } from './gemeinsam';

const ground = H - 160 - Math.round(E * 0.18);
const signTop = Math.max(62, TOP + 58) + Math.round(E * 0.12);
street(ground - 521);
sign(signTop, ground - 224 - signTop - 108);
put(truck(), `left:4px;top:${ground - 246}px`);
const shelf = put('', `left:0;top:${ground - 246}px`);
void pizza({ width: 70, squash: 0.42, edge: 5 }, [0, 45, 90, 135]).then((canvas) => {
  canvas.style.left = '10px';
  canvas.style.top = '112px';
  shelf.append(canvas);
});
steam(60, ground - 138, 0.5);
customer(2, 236, ground + 8, 0.55);
customer(4, 290, ground + 12, 0.57);
customer(1, 346, ground + 7, 0.55);
hint(H - 92);
const main = H - 106 - Math.round(E * 0.1);
if (played) {
  button('continue', 'green', 196.5, main, 262);
  button('new', 'light', 127.500, main + 58, 124 + 0);
  button('endless', 'light', 262, main + 58, 131);
} else {
  button('new', 'green', 196.5, main, 262);
  button('endless', 'light', 196.5, main + 58, 262);
}
gear();
void stage;
