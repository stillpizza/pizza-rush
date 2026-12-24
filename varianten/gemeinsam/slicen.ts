import { ICONS } from '../../src/scenes/look';
import { ShovelScene } from './schaufel';

const PIZZA = { x: 190, y: 772 };
const TOP = 712;
const HIT = 30;
const SPLIT_MS = 110;
const DROP_MS = 260;

export const icon = (kind: string) => (kind === 'mold' ? '🦠' : (ICONS as any)[kind]);

function distance(px: number, py: number, a: any, b: any): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const share = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - a.x - share * dx, py - a.y - share * dy);
}

/** Die Pizza bleibt auf der Arbeitsfläche, Zutaten kommen durch Wischen darauf. */
export class SliceScene extends ShovelScene {
  create() {
    super.create();
    this.trails = new Map();
    this.trail = this.add.graphics().setDepth(5);
    // Der fertige Boden bleibt liegen und lässt sich nicht mehr wegziehen.
    this.round.placeBase = () => false;
    const grip = this.work.gripAt.bind(this.work);
    this.work.gripAt = (point: any) =>
      this.round.dough.ready && point.x > 94 && point.x <= 286 ? null : grip(point);

    window.addEventListener('pointerdown', (event) => {
      if (this.otherPointers.has(event.pointerId)) return;
      this.trails.set(event.pointerId, [{ ...this.pointAt(event), time: this.time.now }]);
    });
    window.addEventListener('pointermove', (event) => {
      const points = this.trails.get(event.pointerId);
      if (!points || event.buttons === 0) return;
      const from = points.at(-1);
      const to = { ...this.pointAt(event), time: this.time.now };
      if (Math.hypot(to.x - from.x, to.y - from.y) < 3) return;
      points.push(to);
      this.slice(from, to);
    });
    const end = (event: PointerEvent) => {
      const points = this.trails.get(event.pointerId);
      if (!points) return;
      this.trails.delete(event.pointerId);
      this.trails.set(`alt${event.pointerId}-${this.time.now}`, points);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  update(time: number, delta: number) {
    super.update(time, delta);
    this.trail.clear();
    for (const [key, points] of this.trails) {
      const fresh = points.filter((p: any) => this.time.now - p.time < 140);
      for (let i = 1; i < fresh.length; i++) {
        this.trail.lineStyle((i / fresh.length) * 9, 0xffffff, 0.85);
        this.trail.lineBetween(fresh[i - 1].x, fresh[i - 1].y, fresh[i].x, fresh[i].y);
      }
      if (String(key).startsWith('alt') && !fresh.length) this.trails.delete(key);
    }
  }

  slice(from: any, to: any) {
    for (const item of [...this.round.falling]) {
      const view = this.falling.get(item.id);
      if (!view || view.y < 118 || view.y > (this.sliceBottom ?? TOP + 10)) continue;
      if (distance(view.x, view.y, from, to) > HIT) continue;
      this.round.falling = this.round.falling.filter((other: any) => other !== item);
      this.cut(item.kind, view, Math.abs(to.x - from.x) > Math.abs(to.y - from.y));
      if (this.round.overloaded) return;
    }
  }

  /** Zwei Hälften trennen sich und fallen auf die Pizza. */
  cut(kind: string, view: any, across: boolean) {
    const { round } = this;
    if (kind === 'mold') {
      this.splat(view, 0x7ddb4a);
      if (round.dough.ready) this.ruin('Verdorben!');
      return;
    }
    this.splat(view, 0xffffff);
    const onPizza = round.dough.ready;
    if (onPizza) {
      round.toppings.push(kind);
      this.showOrder();
    }
    const pizza = this.work.dough?.root;
    const count = round.toppings.length;
    const spot = { x: Math.random() * 48 - 24, y: -8 - count * 3 };
    for (const side of [-1, 1]) {
      const half = this.add
        .text(view.x, view.y, icon(kind), { fontSize: '44px', resolution: 3 })
        .setOrigin(0.5)
        .setAngle(view.angle)
        .setDepth(5);
      const { width, height } = half.frame;
      if (across) half.setCrop(0, side < 0 ? 0 : height / 2, width, height / 2);
      else half.setCrop(side < 0 ? 0 : width / 2, 0, width / 2, height);
      this.tweens.add({
        targets: half,
        x: view.x + (across ? 0 : side * 16),
        y: view.y + (across ? side * 14 : 0),
        duration: SPLIT_MS,
        onComplete: () =>
          this.tweens.add({
            targets: half,
            x: onPizza ? PIZZA.x + spot.x : view.x + side * 30,
            y: onPizza ? PIZZA.y + spot.y : 860,
            scale: onPizza ? 0.5 : 0.8,
            angle: onPizza ? 0 : side * 90,
            duration: onPizza ? DROP_MS : 420,
            ease: 'Quad.easeIn',
            onComplete: () => {
              half.destroy();
              if (side < 0 || !onPizza || !pizza?.active) return;
              pizza.add(this.topping(kind, spot));
              this.tweens.add({ targets: pizza, scaleY: { from: 0.8, to: 1 }, duration: 110 });
            },
          }),
      });
    }
    if (count > 8) this.ruin('Überladen!');
  }

  topping(kind: string, spot: any) {
    return this.add
      .text(spot.x, spot.y, icon(kind), { fontSize: '24px', resolution: 3 })
      .setOrigin(0.5)
      .setData('kind', kind);
  }

  splat(view: any, color: number) {
    const ring = this.add.circle(view.x, view.y, 14).setStrokeStyle(5, color).setDepth(5);
    this.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 220, onComplete: () => ring.destroy() });
  }

  /** Macht aus dem belegten Teig eine Pizza, die sich wegbewegen kann. */
  liftPizza() {
    this.round.dough.present = false;
    this.pizza = this.createPizza();
    this.pizza.root.setPosition(PIZZA.x, PIZZA.y);
    this.round.toppings.forEach((kind: string, i: number) => {
      const topping = this.topping(kind, { x: ((i * 29) % 49) - 24, y: -8 - (i + 1) * 3 });
      this.pizza.root.add(topping);
      this.pizza.toppings.push(topping);
    });
  }

  ruin(message: string) {
    const { round } = this;
    this.liftPizza();
    this.pizza.root.setDepth(6);
    round.falling = [];
    round.untilCleared = 1500;
    this.dropPizza();
    this.message.setText(message);
  }

  useShovel() {
    const { round } = this;
    if (!round.toppings.length || round.overloaded || round.oven.pizzas.length >= 3) return;
    this.liftPizza();
    round.hasBase = true;
    round.moveTo(3);
    const { root } = this.pizza;
    this.bake(round.release());
    root.setDepth(6);
    this.time.delayedCall(190, () => root.active && root.setDepth(this.ovenDepth ?? 1));
  }
}
