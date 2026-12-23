import { Math as PhaserMath, Scene, Scenes, type GameObjects } from 'phaser';
import { OVEN_SLOTS, stageOf, type BakingPizza, type Stage } from '../core/oven';
import { COLUMNS, FALL_MS, MAX_TOPPINGS, OVEN_COLUMN, Round, type Ingredient } from '../core/round';
import { t } from '../texts';
import { FONT, PIZZA_SIZE, RAW_DOUGH, RAW_SAUCE, SAUCE_SIZE } from './look';
import { WorkSurface } from './WorkSurface';

// Platzhalter, bis es eigene Bilder gibt.
const ICONS: Record<Ingredient, string> = {
  tomato: '🍅',
  mushroom: '🍄',
  cheese: '🧀',
  bacon: '🥓',
};
/** Platzhalter für Bräunung und Symbol. Ein Kreuz heißt: so nicht zu verkaufen. */
const STAGE_LOOK: Record<
  Stage,
  { dough: number; sauce: number; tint: number; badge: number; symbol: string; ink: string }
> = {
  raw: {
    dough: RAW_DOUGH,
    sauce: RAW_SAUCE,
    tint: 0xffffff,
    badge: 0xfff4dc,
    symbol: '✕',
    ink: '#5c150b',
  },
  half: {
    dough: 0xe6bd78,
    sauce: 0xdc4a38,
    tint: 0xf2e0c8,
    badge: 0xf5cf7a,
    symbol: '½',
    ink: '#5c150b',
  },
  done: {
    dough: 0xc98a45,
    sauce: 0xb93a26,
    tint: 0xd9b48c,
    badge: 0xd98a2b,
    symbol: '✓',
    ink: '#ffffff',
  },
  browned: {
    dough: 0x8a5426,
    sauce: 0x84291a,
    tint: 0xa87a50,
    badge: 0x7a3f14,
    symbol: '✓✓',
    ink: '#ffffff',
  },
  burnt: {
    dough: 0x2b1c14,
    sauce: 0x1d110c,
    tint: 0x3a2a22,
    badge: 0x111111,
    symbol: '✕',
    ink: '#ff8f7a',
  },
};
const COLUMN_WIDTH = 94;
const FIRST_COLUMN_X = 54;
const HEADER_HEIGHT = 110;
const BASE_Y = 650;
/** Die Plätze im Ofen liegen übereinander, der erste am nächsten zum Pizzaboden. */
const SLOT_HEIGHT = 150;
const FIRST_SLOT_Y = 525;
/** So weit muss eine Pizza nach rechts geschoben werden, um den Ofen zu verlassen. */
const PUSH_OUT = PIZZA_SIZE[0] / 3;
/** Bewegt sich der Finger weniger, ist es ein Tipp und kein Schieben. */
const TAP_SLOP = 12;
const DOUBLE_TAP_MS = 400;
const BLINK_MS = 1000;
/** Zutaten starten verdeckt hinter der Kopfzeile. */
const SPAWN_Y = HEADER_HEIGHT - 30;

const columnX = (position: number) => FIRST_COLUMN_X + position * COLUMN_WIDTH;

const columnAt = (x: number) => (x - FIRST_COLUMN_X) / COLUMN_WIDTH;

const slotY = (slot: number) => FIRST_SLOT_Y - slot * SLOT_HEIGHT;

interface PizzaView {
  root: GameObjects.Container;
  dough: GameObjects.Ellipse;
  sauce: GameObjects.Ellipse;
  toppings: GameObjects.Text[];
}

interface BakingView extends PizzaView {
  badge: GameObjects.Arc;
  symbol: GameObjects.Text;
  arrow: GameObjects.Container;
  stage: Stage | null;
}

/** Ein Tipp auf einen Platz im Ofen. Die Zeit ist die des Aufsetzens. */
interface OvenTap {
  slot: number;
  id: number;
  time: number;
}

interface Push {
  pizza: BakingPizza;
  startX: number;
  startY: number;
  time: number;
  /** Weiteste Entfernung vom Aufsetzpunkt. */
  moved: number;
}

export class PlayScene extends Scene {
  private round!: Round;
  private pizza: PizzaView | null = null;
  private work!: WorkSurface;
  private baking = new Map<number, BakingView>();
  private falling = new Map<number, GameObjects.Text>();
  private loadLabel!: GameObjects.Text;
  private message!: GameObjects.Text;
  private dragPointer: number | null = null;
  /** Berührungen, die im Ofen oder auf der Arbeitsfläche begonnen haben und den Boden nicht bewegen. */
  private otherPointers = new Set<number>();
  /** Pizzen im Ofen, auf denen gerade ein Finger liegt. */
  private pushes = new Map<number, Push>();
  private lastOvenTap: OvenTap | null = null;
  private result = '';

  constructor() {
    super('play');
  }

  create(): void {
    const { width, height } = this.scale;
    this.round = new Round(Math.random);
    this.falling.clear();
    this.dragPointer = null;
    this.pizza = null;
    this.baking.clear();
    this.otherPointers.clear();
    this.pushes.clear();
    this.lastOvenTap = null;
    this.result = '';

    for (let column = 0; column < COLUMNS; column++) {
      this.add.rectangle(columnX(column), height / 2, COLUMN_WIDTH - 12, height, 0x8f2a1a);
    }
    this.drawOven();
    this.work = new WorkSurface(this, this.round, columnAt, (pointer) => {
      this.pizza = this.createPizza();
      this.otherPointers.delete(pointer);
      this.dragPointer = pointer;
    });
    this.add.rectangle(width / 2, HEADER_HEIGHT / 2, width, HEADER_HEIGHT, 0x5c150b).setDepth(3);
    this.loadLabel = this.add
      .text(width / 2, HEADER_HEIGHT / 2, '', { ...FONT, fontSize: '26px', color: '#ffe9c7' })
      .setOrigin(0.5)
      .setDepth(4);
    this.message = this.add
      .text(width / 2, 330, '', { ...FONT, fontSize: '40px', color: '#ffe9c7' })
      .setOrigin(0.5)
      .setDepth(4);
    this.showLoad();
    this.listen();
    document.documentElement.dataset.scene = 'play';
  }

  override update(_time: number, delta: number): void {
    for (const event of this.round.advance(delta)) {
      if (event.type === 'landed') this.showLanded(event.kind);
      if (event.type === 'overloaded') this.dropPizza();
      if (event.type === 'cleared') this.clearMessage();
    }
    this.showFalling();
    this.showBaking();
    this.work.update();
    this.movePizza(delta);
    // Für Browser-Tests, siehe StartScene.
    Object.assign(document.documentElement.dataset, {
      base: this.round.hasBase ? this.round.base.toFixed(2) : '',
      dough: this.round.dough.present ? this.round.dough.taps : '',
      sauce: this.round.dough.present ? this.round.dough.sauced : '',
      toppings: this.round.toppings.length,
      overloaded: this.round.overloaded,
      oven: this.round.oven.pizzas.map((pizza) => `${pizza.slot}:${stageOf(pizza)}`).join(' '),
      arrows: this.round.oven.pizzas
        .filter((pizza) => this.baking.get(pizza.id)?.arrow.visible)
        .map((pizza) => pizza.slot)
        .join(' '),
      result: this.result,
    });
  }

  private movePizza(delta: number): void {
    if (!this.pizza) return;
    const target = columnX(this.round.base);
    // Unter dem Finger ohne Verzögerung, beim Einrasten und bei Tasten kurz gleiten.
    this.pizza.root.x =
      this.dragPointer === null
        ? PhaserMath.Linear(this.pizza.root.x, target, 1 - Math.exp(-delta / 28))
        : target;
  }

  /** Am Fenster statt am Canvas: So reißt das Ziehen neben dem Spielfeld nicht ab. */
  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const endDrag = () => {
      this.dragPointer = null;
      this.bake(this.round.release());
    };
    const release = (event: PointerEvent) => {
      this.otherPointers.delete(event.pointerId);
      // Nur ein echtes Loslassen legt etwas ab, ein Abbruch durch das System nicht.
      const point = event.type === 'pointerup' ? this.pointAt(event) : null;
      this.work.release(event.pointerId, point);
      this.endPush(event.pointerId, point);
      if (event.pointerId === this.dragPointer) endDrag();
    };
    const follow = (event: PointerEvent) => {
      // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
      if (event.buttons === 0) return release(event);
      if (event.type === 'pointerdown') {
        this.otherPointers.delete(event.pointerId);
        // Ein neuer erster Finger heißt: Kein anderer liegt mehr auf.
        if (event.isPrimary && this.dragPointer !== null) endDrag();
        if (event.isPrimary) {
          this.work.releaseAll();
          for (const pointer of [...this.pushes.keys()]) this.endPush(pointer, null);
        }
        const point = this.pointAt(event);
        if (this.startPush(event, point) || this.work.press(event.pointerId, point)) {
          this.otherPointers.add(event.pointerId);
        }
      }
      if (event.type === 'pointermove') {
        this.work.move(event.pointerId, this.pointAt(event));
        this.movePush(event.pointerId, this.pointAt(event));
      }
      if (this.otherPointers.has(event.pointerId)) return;
      if (!this.round.hasBase) return;
      // Gilt auch für einen Finger, der schon auflag, bevor es einen Boden gab.
      this.dragPointer ??= event.pointerId;
      if (event.pointerId !== this.dragPointer) return;
      this.round.moveTo(columnAt(this.pointAt(event).x));
    };
    window.addEventListener('pointerdown', follow, { signal });
    window.addEventListener('pointermove', follow, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.repeat) return;
        if (event.code === 'ArrowLeft') this.bake(this.round.step(-1));
        if (event.code === 'ArrowRight') this.bake(this.round.step(1));
      },
      { signal },
    );
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private pointAt(event: PointerEvent): { x: number; y: number } {
    return { x: this.scale.transformX(event.pageX), y: this.scale.transformY(event.pageY) };
  }

  /** Liefert true, wenn die Berührung einer Pizza im Ofen gilt und nicht dem Pizzaboden. */
  private startPush(event: PointerEvent, { x, y }: { x: number; y: number }): boolean {
    if (Math.abs(x - columnX(OVEN_COLUMN)) > COLUMN_WIDTH / 2) return false;
    const slot = Math.round((FIRST_SLOT_Y - y) / SLOT_HEIGHT);
    const pizza = this.round.oven.pizzas.find((candidate) => candidate.slot === slot);
    const last = this.lastOvenTap;
    // Ein dritter schneller Tipp trifft den leeren Platz und soll nichts in den Ofen schieben.
    if (!pizza) return last?.slot === slot && event.timeStamp - last.time <= DOUBLE_TAP_MS;
    const taken = [...this.pushes.values()].some((push) => push.pizza === pizza);
    if (!taken) {
      this.pushes.set(event.pointerId, {
        pizza,
        startX: x,
        startY: y,
        time: event.timeStamp,
        moved: 0,
      });
    }
    return true;
  }

  private movePush(pointer: number, { x, y }: { x: number; y: number }): void {
    const push = this.pushes.get(pointer);
    const root = push && this.baking.get(push.pizza.id)?.root;
    if (!push || !root) return;
    push.moved = Math.max(push.moved, Math.hypot(x - push.startX, y - push.startY));
    this.tweens.killTweensOf(root);
    root.setPosition(columnX(OVEN_COLUMN) + Math.max(0, x - push.startX), slotY(push.pizza.slot));
  }

  private endPush(pointer: number, point: { x: number; y: number } | null): void {
    const push = this.pushes.get(pointer);
    if (!push) return;
    if (point) this.movePush(pointer, point);
    this.pushes.delete(pointer);
    if (point && point.x - push.startX >= PUSH_OUT) return this.takeOut(push.pizza);
    if (point && push.moved <= TAP_SLOP) {
      const { id, slot } = push.pizza;
      const last = this.lastOvenTap;
      this.lastOvenTap = { id, slot, time: push.time };
      if (last?.id === id && push.time - last.time <= DOUBLE_TAP_MS) {
        return this.takeOut(push.pizza);
      }
    }
    this.tweens.add({
      targets: this.baking.get(push.pizza.id)?.root,
      x: columnX(OVEN_COLUMN),
      y: slotY(push.pizza.slot),
      duration: 150,
    });
  }

  private drawOven(): void {
    const x = columnX(OVEN_COLUMN);
    const top = HEADER_HEIGHT;
    const height = slotY(0) + SLOT_HEIGHT / 2 - top;
    this.add.rectangle(x, this.scale.height / 2, COLUMN_WIDTH - 4, this.scale.height, 0x4a3026);
    this.add.rectangle(x, top + height / 2, COLUMN_WIDTH - 4, height, 0x77523e);
    for (let slot = 0; slot < OVEN_SLOTS; slot++) {
      this.add.rectangle(x, slotY(slot) + 58, COLUMN_WIDTH - 12, 3, 0xc29a80);
    }
    this.add
      .text(x, BASE_Y + 42, t('play.oven'), { ...FONT, fontSize: '20px', color: '#ffb36b' })
      .setOrigin(0.5);
  }

  private createPizza(): PizzaView {
    const dough = this.add.ellipse(0, 0, ...PIZZA_SIZE, RAW_DOUGH);
    const sauce = this.add.ellipse(0, -2, ...SAUCE_SIZE, RAW_SAUCE);
    const root = this.add.container(columnX(this.round.base), BASE_Y, [dough, sauce]).setDepth(2);
    return { root, dough, sauce, toppings: [] };
  }

  /** Die belegte Pizza wandert in den Ofen, und die Spalten sind leer. */
  private bake(pizza: BakingPizza | null): void {
    if (!pizza || !this.pizza) return;
    const { root } = this.pizza;
    this.tweens.killTweensOf(root);
    root.setScale(1).setDepth(1);
    this.tweens.add({
      targets: root,
      x: columnX(OVEN_COLUMN),
      y: slotY(pizza.slot),
      duration: 180,
      ease: 'Quad.easeOut',
    });
    const badge = this.add.circle(-20, 38, 14).setStrokeStyle(2, 0xffe9c7);
    const symbol = this.add
      .text(-20, 38, '', { ...FONT, fontSize: '15px', color: '#ffffff' })
      .setOrigin(0.5);
    const arrow = this.add
      .container(18, 38, [
        this.add.rectangle(-7, 0, 20, 9, 0xffe14d),
        this.add.triangle(10, 0, 0, 0, 0, 24, 16, 12, 0xffe14d),
      ])
      .setVisible(false);
    root.add([badge, symbol, arrow]);
    this.baking.set(pizza.id, { ...this.pizza, badge, symbol, arrow, stage: null });
    this.pizza = null;
    this.dragPointer = null;
    this.showLoad();
  }

  private showBaking(): void {
    for (const pizza of this.round.oven.pizzas) {
      const view = this.baking.get(pizza.id);
      const stage = stageOf(pizza);
      if (!view) continue;
      // Weich an und aus, einmal pro Sekunde.
      view.arrow.alpha = 0.55 + 0.45 * Math.cos((this.time.now / BLINK_MS) * 2 * Math.PI);
      if (view.stage === stage) continue;
      view.stage = stage;
      const look = STAGE_LOOK[stage];
      view.dough.setFillStyle(look.dough);
      view.sauce.setFillStyle(look.sauce);
      for (const topping of view.toppings) topping.setTint(look.tint);
      view.arrow.setVisible(stage === 'done' || stage === 'browned');
      view.badge.setFillStyle(look.badge);
      view.symbol.setText(look.symbol).setColor(look.ink);
    }
  }

  private takeOut(pizza: BakingPizza): void {
    const taken = this.round.oven.takeOut(pizza.id);
    const view = this.baking.get(pizza.id);
    if (!taken || !view) return;
    this.baking.delete(pizza.id);
    this.result = `${taken.sold ? 'sold' : 'failed'}:${taken.stage}`;

    this.tweens.killTweensOf(view.root);
    this.tweens.add({
      targets: view.root,
      x: this.scale.width + PIZZA_SIZE[0],
      duration: 200,
      onComplete: () => view.root.destroy(),
    });
    const text = `${t(taken.sold ? 'play.sold' : 'play.failed')}\n${t(`stage.${taken.stage}`)}`;
    const label = this.add
      .text(columnX(OVEN_COLUMN) - COLUMN_WIDTH / 2 - 8, slotY(pizza.slot), text, {
        ...FONT,
        fontSize: '26px',
        align: 'right',
        color: taken.sold ? '#b9f28a' : '#ff8f7a',
        stroke: '#5c150b',
        strokeThickness: 6,
      })
      .setOrigin(1, 0.5)
      .setDepth(4);
    this.tweens.add({
      targets: label,
      alpha: 0,
      delay: 1000,
      duration: 300,
      onComplete: () => label.destroy(),
    });
  }

  private showFalling(): void {
    const current = new Set(this.round.falling.map((item) => item.id));
    for (const [id, view] of this.falling) {
      if (current.has(id)) continue;
      view.destroy();
      this.falling.delete(id);
    }
    for (const item of this.round.falling) {
      let view = this.falling.get(item.id);
      if (!view) {
        view = this.add
          .text(columnX(item.column), 0, ICONS[item.kind], { fontSize: '44px', resolution: 3 })
          .setOrigin(0.5)
          .setDepth(1);
        this.falling.set(item.id, view);
      }
      view.y = PhaserMath.Linear(SPAWN_Y, BASE_Y, item.age / FALL_MS);
    }
  }

  private showLanded(kind: Ingredient): void {
    if (!this.pizza) return;
    const count = this.round.toppings.length;
    const topping = this.add
      .text(PhaserMath.Between(-24, 24), -8 - count * 3, ICONS[kind], {
        fontSize: '24px',
        resolution: 3,
      })
      .setOrigin(0.5);
    this.pizza.root.add(topping);
    this.pizza.toppings.push(topping);
    this.tweens.add({ targets: this.pizza.root, scaleY: { from: 0.86, to: 1 }, duration: 120 });
    this.showLoad();
  }

  private dropPizza(): void {
    if (!this.pizza) return;
    const lost = this.pizza.root;
    this.tweens.killTweensOf(lost);
    this.tweens.add({
      targets: lost,
      angle: 35,
      y: this.scale.height + 80,
      duration: 700,
      ease: 'Quad.easeIn',
      onComplete: () => lost.destroy(),
    });
    this.pizza = null;
    this.dragPointer = null;
    this.message.setText(t('play.overloaded'));
  }

  private clearMessage(): void {
    this.message.setText('');
    this.showLoad();
  }

  private showLoad(): void {
    const count = this.round.toppings.length;
    this.loadLabel
      .setText(`${t('play.load')} ${count}/${MAX_TOPPINGS}`)
      .setColor(count >= MAX_TOPPINGS - 1 ? '#ff8f7a' : '#ffe9c7');
  }
}
