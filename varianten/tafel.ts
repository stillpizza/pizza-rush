import { EVENTS, Player, type Event, type Variant } from './gemeinsam/klang';

const board = document.querySelector('#tafel')!;
const players = (['a', 'b', 'c'] as Variant[]).map((variant) => new Player(variant));
Object.assign(window, { players });
void Promise.all(players.map((player) => player.load())).then(() => {
  for (const [event, [label]] of Object.entries(EVENTS)) {
    const name = document.createElement('span');
    name.textContent = label;
    board.append(name);
    for (const player of players) {
      const button = document.createElement('button');
      button.textContent = player.variant.toUpperCase();
      button.ariaLabel = `${label}, Variante ${player.variant.toUpperCase()}`;
      button.onclick = () => setTimeout(() => player.play(event as Event), 30);
      board.append(button);
    }
  }
  document.documentElement.dataset.klang = 'bereit';
});
