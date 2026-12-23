import { Renderer, Scenes, type GameObjects, type Scene } from 'phaser';
import type { Round } from '../core/round';
import { t } from '../texts';
import { FONT, PIZZA_SIZE, RAW_DOUGH, RAW_SAUCE, SAUCE_SIZE } from './look';

/** Ab hier beginnt unten die Arbeitsfläche: Dose, Ausrollbereich, Teigballenbox. */
const TOP = 712;
const CENTER_Y = 772;
const CAN = { x: 49, width: 82 };
const ROLL_AREA = { x: 190, width: 184 };
const DOUGH_BOX = { x: 336, width: 92 };
/** Grenzen mitten in den Lücken, damit kein Finger dazwischen ins Leere trifft. */
const CAN_EDGE = 94;
const BOX_EDGE = 286;
/** Breite und Höhe des Teigs nach jedem Tipp. Halb ausgerollt hat er die halbe Fläche. */
const DOUGH_SIZES = [
  [42, 38],
  [48, 35],
  [54, 32],
  [62, 30],
  [70, 34],
  [78, 38],
  PIZZA_SIZE,
] as const;
const BALL_SIZE = DOUGH_SIZES[0];
const LADLE_SIZE = [36, 28] as const;

interface Point {
  x: number;
  y: number;
}

interface DoughView {
  root: GameObjects.Container;
  shadow: GameObjects.Ellipse;
  body: GameObjects.Ellipse;
  gloss: GameObjects.Ellipse;
  inside: GameObjects.Ellipse;
  sauce: GameObjects.Ellipse;
  taps: number;
}

/** Was ein Finger gerade zieht. */
type Grip = { kind: 'base' } | { kind: 'ladle' } | { kind: 'ball'; view: GameObjects.Container };

/** Berührt die Kelle an dieser Stelle den ausgerollten Teig? */
const touchesDough = (x: number, y: number) =>
  Math.hypot(
    (x - ROLL_AREA.x) / ((PIZZA_SIZE[0] + LADLE_SIZE[0]) / 2),
    (y - CENTER_Y) / ((PIZZA_SIZE[1] + LADLE_SIZE[1]) / 2),
  ) <= 1;

/** Die Arbeitsfläche: Teigballen holen, ausrollen, Sauce verteilen, Boden wegziehen. */
export class WorkSurface {
  private readonly grips = new Map<number, Grip>();
  private readonly ladle: GameObjects.Container;
  private dough: DoughView | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly toColumn: (x: number) => number,
    /** Der Boden liegt jetzt auf den Spalten und folgt weiter diesem Finger. */
    private readonly onPlaced: (pointer: number) => void,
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
  press(pointer: number, point: Point): boolean {
    if (point.y < TOP) return false;
    const grip = this.gripAt(point);
    if (grip) this.grips.set(pointer, grip);
    this.move(pointer, point);
    return true;
  }

  move(pointer: number, { x, y }: Point): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    if (grip.kind === 'ball') grip.view.setPosition(x, y);
    if (grip.kind === 'ladle') {
      // Auch den Weg prüfen: Ein schneller Zug überspringt den Teig sonst zwischen zwei Meldungen.
      const { x: fromX, y: fromY } = this.ladle;
      for (let part = 1; part <= 10; part++) {
        const share = part / 10;
        if (touchesDough(fromX + (x - fromX) * share, fromY + (y - fromY) * share)) {
          this.round.dough.addSauce();
        }
      }
      this.ladle.setPosition(x, y);
    }
    if (grip.kind === 'base') {
      this.dough?.root.setPosition(x, y);
      if (y >= TOP || !this.round.placeBase(this.toColumn(x))) return;
      this.grips.delete(pointer);
      this.update();
      this.onPlaced(pointer);
    }
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt alles an seinen Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    if (point && grip.kind === 'ladle') this.move(pointer, point);
    this.grips.delete(pointer);
    if (grip.kind === 'base' && this.dough) {
      this.dough.root.setDepth(4);
      this.glide(this.dough.root, ROLL_AREA.x, CENTER_Y);
    }
    if (grip.kind === 'ladle') {
      this.glide(this.ladle, CAN.x, CENTER_Y - 16);
    }
    if (grip.kind === 'ball') {
      const inArea = point && point.y >= TOP && point.x > CAN_EDGE && point.x <= BOX_EDGE;
      if (inArea && this.round.dough.place()) grip.view.destroy();
      else this.glide(grip.view, DOUGH_BOX.x, CENTER_Y, () => grip.view.destroy());
    }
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
    if (this.round.dough.ready && this.dough) {
      if (this.holds('base')) return null;
      this.scene.tweens.killTweensOf(this.dough.root);
      this.dough.root.setDepth(6).setScale(1);
      return { kind: 'base' };
    }
    this.round.dough.tap();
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
