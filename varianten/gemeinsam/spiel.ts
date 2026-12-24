import { Dough } from '../../src/core/dough';
import { Oven, stageOf } from '../../src/core/oven';
import { Round } from '../../src/core/round';
import { WorkSurface } from '../../src/scenes/WorkSurface';
import { Player, SCALE, type Event, type Variant } from './klang';

/** Das echte Spiel. Die Klänge hängen sich von außen an die Spielregeln. */
export async function run(variant: Variant): Promise<void> {
  const player = new Player(variant);
  Object.assign(window, { player });
  const vary = () => (variant === 'c' ? 1 : 0.95 + Math.random() * 0.1);
  const wrap = <T extends object>(proto: T, name: string, make: (old: (...args: any[]) => any) => (this: any, ...args: any[]) => any) => {
    (proto as any)[name] = make((proto as any)[name]);
  };

  wrap(Dough.prototype, 'tap', (old) => function () {
    if (this.present && this.taps < 3) player.play(`tap${this.taps}` as Event);
    old.call(this);
  });
  wrap(Dough.prototype, 'addSauce', (old) => function () {
    const added = old.call(this);
    if (added) player.play('sauce');
    return added;
  });
  wrap(Round.prototype, 'placeDough', (old) => function () {
    const placed = old.call(this);
    if (placed === 'placed') player.play('place', { rate: vary() });
    if (placed === 'broke') player.play('broke');
    return placed;
  });
  wrap(Round.prototype, 'cut', (old) => function (items) {
    const before = this.toppings.length;
    const slices = old.call(this, items);
    let index = before;
    slices.forEach(({ item, landed }: any, i: number) => {
      if (item.kind === 'mold') return;
      // Mehrere auf einen Streich erklingen kurz nacheinander. In C steigt der Ton mit jeder Zutat.
      const rate = variant === 'c' ? SCALE[landed ? Math.min(index++, 8) : 0]! / SCALE[0]! : vary();
      player.play(item.kind, { rate, delay: i * 0.06, volume: landed ? 1 : 0.45 });
    });
    if (this.lost && slices.length > 0) player.play('lost');
    return slices;
  });
  let swiped = 0;
  let last = 0;
  wrap(Round.prototype, 'slice', (old) => function (from, to) {
    const now = performance.now();
    if (now - last > 120) swiped = 0;
    last = now;
    const before = swiped;
    swiped += Math.hypot(to.x - from.x, to.y - from.y);
    if (before < 45 && swiped >= 45) player.play('whoosh', { rate: vary() });
    return old.call(this, from, to);
  });
  wrap(WorkSurface.prototype, 'land', (old) => function (...args) {
    if (this.round.dough.ready && !this.round.lost) player.play('land', { rate: vary() });
    old.apply(this, args);
  });
  wrap(Round.prototype, 'shovel', (old) => function () {
    const pizza = old.call(this);
    if (pizza) player.play('oven');
    return pizza;
  });
  wrap(Oven.prototype, 'advance', (old) => function (ms) {
    const before = this.pizzas.map(stageOf);
    old.call(this, ms);
    this.pizzas.forEach((pizza: any, i: number) => {
      const stage = stageOf(pizza);
      if (stage === before[i]) return;
      // Jeder Ofenplatz klingt etwas anders.
      if (stage === pizza.order.stage) player.play('ready', { rate: [1, 1.122, 1.26][pizza.slot] });
      if (stage === 'burnt') player.play('burnt');
    });
    player.baking(this.pizzas.length);
  });
  wrap(Round.prototype, 'serve', (old) => function (id) {
    const served = old.call(this, id);
    if (served) player.play(!served.sold ? 'failed' : served.tip > 0 ? 'perfect' : 'sold');
    return served;
  });
  const ended = new WeakSet<Round>();
  wrap(Round.prototype, 'advance', (old) => function (ms) {
    old.call(this, ms);
    if (!this.over || ended.has(this)) return;
    ended.add(this);
    player.play('over', { delay: 0.5 });
  });

  const loaded = player.load();
  await import('../../src/main');
  await loaded;
  document.documentElement.dataset.klang = 'bereit';
}
