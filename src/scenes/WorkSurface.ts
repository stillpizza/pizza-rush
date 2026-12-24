import { Renderer, Scenes, type GameObjects, type Scene } from 'phaser';
import { speaker } from '../sound';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Round } from '../core/round';
import { t } from '../texts';
import { FONT, PIZZA_SIZE, RAW_DOUGH, RAW_SAUCE, SAUCE_SIZE } from './look';
import { createTopping, PIZZA_SPOT, touchesPizza } from './pizza';

/** Ab hier beginnt unten die Arbeitsfläche: Dose, Ausrollbereich, Teigballenbox. */
const TOP = 712;
const CENTER_Y = PIZZA_SPOT.y;
const CAN = { x: 49, width: 82 };
const ROLL_AREA = { x: PIZZA_SPOT.x, width: 184 };
const DOUGH_BOX = { x: 336, width: 92 };
/** Grenzen mitten in den Lücken, damit kein Finger dazwischen ins Leere trifft. */
const CAN_EDGE = 94;
const BOX_EDGE = 286;
/** Breite und Höhe des Teigs nach jedem Tipp. Halb ausgerollt hat er die halbe Fläche. */
const DOUGH_SIZES = [[42, 38], [52, 34], [62, 30], PIZZA_SIZE] as const;
const BALL_SIZE = DOUGH_SIZES[0];
const LADLE_SIZE = [36, 28] as const;

interface DoughView {
  root: GameObjects.Container;
  shadow: GameObjects.Ellipse;
  body: GameObjects.Ellipse;
  gloss: GameObjects.Ellipse;
  inside: GameObjects.Ellipse;
  sauce: GameObjects.Ellipse;
  taps: number;
}

/** Was ein Finger gerade zieht. Die belegte Pizza bleibt liegen und lässt sich nur antippen. */
type Grip = { kind: 'ladle' } | { kind: 'pizza' } | { kind: 'ball'; view: GameObjects.Container };

/** Die Arbeitsfläche: Teigballen holen, ausrollen, Sauce verteilen, Pizza belegen. */
export class WorkSurface {
  private readonly grips = new Map<number, Grip & { press: Press }>();
  private readonly doubleTap = new DoubleTap<Grip['kind']>();
  private readonly ladle: GameObjects.Container;
  private dough: DoughView | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    /** Das Geld reicht nicht für einen Boden. */
    private readonly onBroke: () => void,
    /** Doppeltipp auf die belegte Pizza. */
    private readonly onPizza: () => void,
  ) {
    const { width, height } = scene.scale;
    const surface = scene.add
      .renderTexture(0, TOP, width, height - TOP)
      .setOrigin(0)
      .setDepth(3);
    const paint = () => this.paint(surface);
    paint();
    // Verwirft der Browser die Grafik, etwa beim App-Wechsel, stellt Phaser dieses Bild nicht selbst her.
    scene.renderer.on(Renderer.Events.RESTORE_WEBGL, paint);
    scene.events.once(Scenes.Events.SHUTDOWN, () =>
      scene.renderer.off(Renderer.Events.RESTORE_WEBGL, paint),
    );
    this.ladle = scene.add
      .container(CAN.x, CENTER_Y - 16, [
        scene.add.rectangle(20, -22, 7, 52, 0xb9bec4).setAngle(42),
        scene.add.ellipse(0, 0, ...LADLE_SIZE, 0xd7dbe0),
        scene.add.ellipse(0, -1, 28, 20, RAW_SAUCE),
      ])
      .setDepth(5);
  }

  /** Liefert true, wenn die Berührung auf der Arbeitsfläche beginnt. */
  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): boolean {
    if (point.y < TOP) return false;
    const grip = this.gripAt(point);
    if (grip) this.grips.set(pointer, { ...grip, press: new Press(point, timeStamp) });
    this.move(pointer, point);
    return true;
  }

  move(pointer: number, point: Point): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    const { x, y } = point;
    grip.press.move(point);
    if (grip.kind === 'ball') grip.view.setPosition(x, y);
    if (grip.kind === 'ladle') {
      if (touchesPizza(this.ladle, point, LADLE_SIZE)) this.round.dough.addSauce();
      this.ladle.setPosition(x, y);
    }
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt alles an seinen Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    if (point && grip.kind === 'ladle') this.move(pointer, point);
    this.grips.delete(pointer);
    const { kind, press } = grip;
    const twice = point !== null && press.isTap && this.doubleTap.tap(kind, press.time);
    if (kind === 'pizza' && twice) this.onPizza();
    if (grip.kind === 'ladle') {
      if (twice && this.round.dough.addSauce()) this.ladle.setPosition(ROLL_AREA.x, CENTER_Y);
      this.glide(this.ladle, CAN.x, CENTER_Y - 16);
    }
    if (grip.kind === 'ball') {
      const inArea = point && point.y >= TOP && point.x > CAN_EDGE && point.x <= BOX_EDGE;
      const placed = inArea || twice ? this.round.placeDough() : null;
      if (placed === 'broke') this.onBroke();
      if (placed === 'placed') grip.view.destroy();
      else this.glide(grip.view, DOUGH_BOX.x, CENTER_Y, () => grip.view.destroy());
    }
  }

  /** Eine Zutat ist angekommen. Inzwischen kann die Pizza schon weg sein, dann passiert nichts. */
  land(kind: Ingredient, index: number): void {
    const { dough, lost, toppings } = this.round;
    if (!this.dough || !dough.ready || lost || toppings[index] !== kind) return;
    const { root } = this.dough;
    root.add(createTopping(this.scene, kind, index));
    speaker.play('land');
    this.scene.tweens.add({ targets: root, scaleY: { from: 0.8, to: 1 }, duration: 110 });
  }

  releaseAll(): void {
    for (const pointer of [...this.grips.keys()]) this.release(pointer, null);
  }

  update(): void {
    const { dough } = this.round;
    if (!dough.present) {
      this.dough?.root.destroy();
      this.dough = null;
      return;
    }
    this.dough ??= this.createDough(ROLL_AREA.x, CENTER_Y);
    const { root, shadow, body, gloss, inside, sauce, taps } = this.dough;
    sauce.setVisible(dough.sauced);
    if (taps === dough.taps) return;
    this.dough.taps = dough.taps;
    const size: readonly [number, number] = DOUGH_SIZES[dough.taps]!;
    shadow.setSize(...size);
    body.setSize(...size);
    gloss.setVisible(dough.stage === 'ball');
    inside.setVisible(dough.stage === 'full');
    this.scene.tweens.add({ targets: root, scaleY: { from: 0.75, to: 1 }, duration: 100 });
  }

  private gripAt({ x }: Point): Grip | null {
    if (x > BOX_EDGE) {
      const { root } = this.createDough(DOUGH_BOX.x, CENTER_Y);
      return { kind: 'ball', view: root.setDepth(6) };
    }
    if (x <= CAN_EDGE) {
      if (this.holds('ladle')) return null;
      this.scene.tweens.killTweensOf(this.ladle);
      return { kind: 'ladle' };
    }
    const { dough, toppings } = this.round;
    if (dough.ready && toppings.length > 0) return { kind: 'pizza' };
    dough.tap();
    return null;
  }

  private holds(kind: Grip['kind']): boolean {
    return [...this.grips.values()].some((grip) => grip.kind === kind);
  }

  private glide(
    target: GameObjects.Container,
    x: number,
    y: number,
    onComplete?: () => void,
  ): void {
    this.scene.tweens.add({ targets: target, x, y, duration: 150, onComplete });
  }

  private createDough(x: number, y: number): DoughView {
    const { add } = this.scene;
    const shadow = add.ellipse(0, 3, ...BALL_SIZE, 0xb98a55);
    const body = add.ellipse(0, 0, ...BALL_SIZE, RAW_DOUGH);
    const gloss = add.ellipse(-7, -8, 14, 9, 0xfffaf0);
    const inside = add.ellipse(0, -2, ...SAUCE_SIZE, 0xe3c48f).setVisible(false);
    const sauce = add.ellipse(0, -2, ...SAUCE_SIZE, RAW_SAUCE).setVisible(false);
    const root = add.container(x, y, [shadow, body, gloss, inside, sauce]).setDepth(4);
    return { root, shadow, body, gloss, inside, sauce, taps: 0 };
  }

  /** Einmal in ein Bild gezeichnet: Als Einzelteile kostet die Arbeitsfläche spürbar Bildrate. */
  private paint(target: GameObjects.RenderTexture): void {
    const { add } = this.scene;
    const label = { ...FONT, fontSize: '15px', color: '#ffe9c7' };
    const y = CENTER_Y - TOP;
    const parts: GameObjects.GameObject[] = [
      add.rectangle(ROLL_AREA.x, y, ROLL_AREA.width, 104, 0xb07a48).setStrokeStyle(2, 0xd9a874),
      add.rectangle(DOUGH_BOX.x, y, DOUGH_BOX.width, 104, 0x5f3b20),
      // Die Dose von schräg oben: Wand, Rand, Sauce.
      add.rectangle(CAN.x, y + 8, CAN.width - 8, 48, 0xa9b0b7),
      add.ellipse(CAN.x, y + 32, CAN.width - 8, 26, 0xa9b0b7),
      add.ellipse(CAN.x, y - 16, CAN.width - 8, 40, 0xd7dbe0),
      add.ellipse(CAN.x, y - 15, CAN.width - 18, 32, 0xc4392b),
      add.text(ROLL_AREA.x, y + 40, t('play.roll'), label).setOrigin(0.5),
      add.text(DOUGH_BOX.x, y + 40, t('play.doughBox'), label).setOrigin(0.5),
      add.text(CAN.x, y + 24, t('play.sauce'), { ...label, color: '#5c150b' }).setOrigin(0.5),
    ];
    for (const [ballX, ballY] of [
      [-21, -24],
      [21, -24],
      [0, 6],
    ] as const) {
      parts.push(this.createDough(DOUGH_BOX.x + ballX, y + ballY).root);
    }
    target.fill(0x8a5a33).draw(parts).render();
    for (const part of parts) part.destroy();
  }
}
