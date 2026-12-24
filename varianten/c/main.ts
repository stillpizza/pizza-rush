import { icon, SliceScene } from '../gemeinsam/slicen';
import { run } from '../gemeinsam/start';

const GRAVITY = 0.00062;
const KINDS = ['tomato', 'mushroom', 'cheese', 'bacon'];
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Zutaten werden von unten hochgeworfen, einzeln oder mehrere zugleich, dazwischen Schimmel. */
class FlightScene extends SliceScene {
  create() {
    super.create();
    // Keine Spalten mehr, nur eine freie Fläche.
    this.add.rectangle(148, 422, 282, 844, 0x8f2a1a);
    const { round } = this;
    let wait = 300;
    let id = 0;
    round.spawn = (ms: number) => {
      wait -= ms;
      if (wait > 0) return;
      wait = between(750, 1150);
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const x = between(45, 250);
        const peak = between(190, 400);
        const vy = Math.sqrt(2 * GRAVITY * (740 - peak));
        const target = between(45, 250);
        round.falling.push({
          id: id++,
          kind: Math.random() < 0.18 ? 'mold' : KINDS[Math.floor(Math.random() * 4)],
          column: -1,
          age: -i * 130,
          x,
          vx: (target - x) / ((2 * vy) / GRAVITY),
          vy,
          spin: between(-0.09, 0.09),
        });
      }
    };
  }

  showFalling() {
    const current = new Set(this.round.falling.map((item: any) => item.id));
    for (const [id, view] of this.falling) {
      if (current.has(id)) continue;
      view.destroy();
      this.falling.delete(id);
    }
    for (const item of this.round.falling) {
      let view = this.falling.get(item.id);
      if (!view) {
        view = this.add
          .text(item.x, 900, icon(item.kind), { fontSize: '46px', resolution: 3 })
          .setOrigin(0.5)
          .setDepth(1);
        this.falling.set(item.id, view);
      }
      const t = Math.max(0, item.age);
      view.setPosition(item.x + item.vx * t, 740 - item.vy * t + (GRAVITY * t * t) / 2);
      view.angle = item.spin * t;
    }
  }
}

run(FlightScene, 'C: Slicen im Flug', [
  'Boden vorbereiten und liegen lassen.',
  '<b>Wische</b> durch die bestellten Zutaten: Sie fallen auf die Pizza.',
  'Triff keinen Schimmel 🦠, sonst ist die Pizza verloren.',
  'Tippe auf die <b>Schaufel</b>: Die Pizza kommt in den Ofen.',
]);
