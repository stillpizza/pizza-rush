import { EVENTS, Player, type Event } from './gemeinsam/klang';
import type { Loop } from './gemeinsam/musik';

const player = new Player();
Object.assign(window, { player });
const play = document.querySelector<HTMLAnchorElement>('#spielen')!;
const chosen = { musik: 'tarantella', ofen: 'holz' };
let sounding: Loop | null = null;

function show() {
  play.href = `a/index.html?${new URLSearchParams(chosen)}`;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-art]')) {
    const { art, wert } = button.dataset;
    button.ariaPressed = String(chosen[art as 'musik' | 'ofen'] === wert);
    button.querySelector('i')!.textContent = wert === sounding ? '■' : wert ? '▶' : '';
  }
}
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-art]')) {
  button.onclick = () => {
    const wert = button.dataset.wert as Loop | '';
    chosen[button.dataset.art as 'musik' | 'ofen'] = wert;
    const next = wert && wert !== sounding ? wert : null;
    if (sounding) player.loop(sounding, 0);
    sounding = next;
    show();
    if (next) setTimeout(() => player.loop(next, button.dataset.art === 'ofen' ? 1 : 0.7), 30);
  };
}
show();

const board = document.querySelector('#tafel')!;
void player.load().then(() => {
  for (const [event, [label]] of Object.entries(EVENTS)) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => setTimeout(() => player.play(event as Event), 30);
    board.append(button);
  }
  document.documentElement.dataset.klang = 'bereit';
});
