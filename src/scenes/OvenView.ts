import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import {
  signalOf,
  STAGE_MS,
  STAGES,
  stageOf,
  timeLeft,
  type BakingPizza,
  type Signal,
  type Timing,
} from '../core/oven';
import type { Round } from '../core/round';
import { addImage } from '../images';
import { PIXELS, WIDTH } from '../screen';
import { t } from '../texts';
import { VARIANT } from '../variante';
import { Dial } from './Dial';
import { onLayer, pulseAt, TEXT, type Own } from './look';
import { Notice } from './Notice';
import { dropPizza, sendPizza, sizeOf } from './pizzaMoves';
import { painter, PizzaPicture, SAUCED } from './PizzaPicture';
import { navX } from './StationNav';

/** Plätze im Ofen. Der erste liegt vorne und ist deshalb größer. */
export const SLOTS = [
  { x: 168, y: 434, angle: { width: 164, squash: 0.52, edge: 7 } },
  { x: 110, y: 310, angle: { width: 138, squash: 0.5, edge: 6 } },
  { x: 274, y: 310, angle: { width: 138, squash: 0.5, edge: 6 } },
] as const;
/** So lange geht eine Backstufe in die nächste über. */
const FADE_MS = 400;
const GAUGE_RADIUS = 32;
const FLAME_Y = 182;
/** Rauchwolken je Pizza, wie lange eine aufsteigt und wie hoch. */
const SMOKE = { puffs: 7, riseMs: 2100, height: 112 };

interface BakingView {
  root: GameObjects.Container;
  picture: PizzaPicture;
  glow: GameObjects.Image;
  /** Roter Schein um den Tacho. */
  halo: GameObjects.Image;
  smoke: GameObjects.Image[];
  dial: Dial;
  /** Mitte des Tachos im Bild. */
  center: Point;
  signal: Signal | null;
}

/** Der Ofen: drei Plätze, an jeder Pizza ein Tacho. Ein Tipp holt sie heraus. */
export class OvenView {
  readonly layer: GameObjects.Layer;
  readonly notice: Notice;
  private readonly own: Own;
  private readonly views = new Map<BakingPizza, BakingView>();
  private readonly fire: GameObjects.Image;
  /** Nur in den Varianten: Flammen in mehreren Lagen und ihr Schein auf dem Stein. */
  private readonly flames: {
    image: GameObjects.Image;
    size: number;
    speed: number;
    phase: number;
  }[] = [];
  private readonly lights: GameObjects.Image[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    /** Erklärt beim ersten Mal, was an der angetippten Pizza nicht stimmt. Liefert, ob sie dafür liegen bleibt. */
    private readonly explain: (pizza: BakingPizza) => boolean,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    this.notice = new Notice(scene, this.own);
    this.own(addImage(scene, VARIANT ? `oven-${VARIANT}` : 'oven', WIDTH / 2, 315.5));
    this.fire = this.own(addImage(scene, 'fire', WIDTH / 2, FLAME_Y + 52).setOrigin(0.5, 1));
    if (!VARIANT) return;
    this.fire.setVisible(false);
    const places =
      VARIANT === 'c'
        ? [
            [44, 233, 0.8],
            [346, 233, 0.8],
          ]
        : [[WIDTH / 2, 231, 0.92]];
    for (const [x, y, size] of places as [number, number, number][]) {
      this.lights.push(this.own(addImage(scene, 'firelight', x, y + 8)).setBlendMode('ADD'));
      for (let layer = 0; layer < 3; layer++) {
        const image = this.own(addImage(scene, `flame-${layer}`, x, y)).setOrigin(0.5, 0.96);
        this.flames.push({ image, size, speed: [1, 1.37, 1.9][layer]!, phase: x + layer * 2 });
      }
    }
  }

  /** Was gerade gemalt zu sehen ist, für Browser-Tests. */
  get look(): string {
    return [...this.views].map(([{ slot }, { picture }]) => `${slot}:${picture.key}`).join(' ');
  }

  /** Was die Tachos zeigen, für Browser-Tests. */
  get dials(): string {
    return [...this.views].map(([{ slot }, { dial }]) => `${slot}:${dial.look}`).join(' ');
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): (() => void) | null {
    const { pizzas } = this.round.oven;
    // Ein Tacho kann über der Pizza dahinter liegen, deshalb zählt er zuerst.
    const pizza =
      pizzas.find((candidate) => {
        const { x, y } = this.views.get(candidate)?.center ?? { x: -100, y: 0 };
        return Math.hypot(point.x - x, point.y - y) <= GAUGE_RADIUS + 4;
      }) ??
      pizzas.find(({ slot }) => {
        const { x, y, angle } = SLOTS[slot]!;
        const { width, height } = sizeOf(angle);
        const reach = { x: width / 2 + 8, y: height / 2 + 8 };
        return Math.hypot((point.x - x) / reach.x, (point.y - y) / reach.y) <= 1;
      });
    return pizza ? () => this.takeOut(pizza) : null;
  }

  update(): void {
    const { pizzas } = this.round.oven;
    this.fire.scaleY = (1 + 0.035 * Math.sin(this.scene.time.now / 110)) / PIXELS;
    const time = this.scene.time.now / 170;
    for (const { image, size, speed, phase } of this.flames) {
      const t = time * speed + phase;
      const lick = 0.09 * Math.sin(t) + 0.06 * Math.sin(t * 2.3 + 1);
      image.setScale(((1 - lick * 0.5) * size) / PIXELS, ((1 + lick) * size) / PIXELS);
      image.setAngle(2.2 * Math.sin(t * 0.7)).setAlpha(0.92 + 0.08 * Math.sin(t * 1.7));
    }
    for (const light of this.lights) {
      const flicker = 0.5 * Math.sin(time * 1.3) + 0.5 * Math.sin(time * 2.9 + 1);
      light.setAlpha(0.5 + 0.16 * flicker).setScale((1.5 + 0.06 * flicker) / PIXELS);
    }
    for (const pizza of pizzas) {
      let view = this.views.get(pizza);
      if (!view) {
        view = this.create(pizza);
        this.views.set(pizza, view);
      }
      this.updatePicture(pizza, view);
      this.updateSignal(pizza, view);
      view.dial.update();
    }
  }

  private updatePicture(pizza: BakingPizza, { picture }: BakingView): void {
    const { toppings } = pizza;
    const stage = stageOf(pizza);
    const waiting = this.round.station === 'oven' || picture.empty;
    picture.show({ ...SAUCED, stage, toppings }, waiting ? 'now' : 'ahead', FADE_MS);
    // Wer sofort in den Ofen schaut, sieht bis dahin den Boden mit Sauce.
    if (picture.empty) picture.show(SAUCED, 'now', FADE_MS);
    const next = STAGES[STAGES.indexOf(stage) + 1];
    if (next) painter.want({ ...SAUCED, stage: next, toppings }, 'ahead');
  }

  private updateSignal(pizza: BakingPizza, view: BakingView): void {
    const signal = signalOf(pizza);
    const late = signal === 'late';
    if (view.signal !== signal) {
      view.signal = signal;
      view.glow.setVisible(signal !== null).setTexture(late ? 'glow-late' : 'glow');
      view.dial.light(signal === 'go');
      for (const part of [view.halo, ...view.smoke]) part.setVisible(late);
    }
    if (!late) return;
    const { now } = this.scene.time;
    const pulse = pulseAt(now);
    view.glow.setAlpha(0.65 + 0.35 * pulse);
    view.halo.setAlpha(0.6 + 0.4 * pulse).setScale((0.96 + 0.1 * pulse) / PIXELS);
    // Je näher das Verbrennen rückt, desto dichter und dicker wird der Rauch.
    const density = 1 - (0.6 * timeLeft(pizza)) / (2 * STAGE_MS);
    const { width } = SLOTS[pizza.slot]!.angle;
    view.smoke.forEach((puff, index) => {
      const part = index / SMOKE.puffs;
      const rise = (now / SMOKE.riseMs + part) % 1;
      const side = Math.sin(part * 40) * 0.26 * width;
      puff
        .setPosition(side + 8 * Math.sin(now / 420 + index), -8 - rise * SMOKE.height)
        .setScale(((0.6 + rise) * (0.6 + 0.7 * density)) / PIXELS)
        .setAlpha(Math.sin(rise * Math.PI) * density);
    });
  }

  private create(pizza: BakingPizza): BakingView {
    const { scene } = this;
    const { slot } = pizza;
    const { x, y, angle } = SLOTS[slot]!;
    const { width } = sizeOf(angle);
    const picture = new PizzaPicture(scene, angle);
    const glow = addImage(scene, 'glow', 0, 4, (width * 1.18) / 196).setVisible(false);
    const halo = addImage(scene, 'gauge-late', 0, 0).setVisible(false);
    const smoke = Array.from({ length: SMOKE.puffs }, () =>
      addImage(scene, 'smoke', 0, 0).setVisible(false),
    );
    const dial = new Dial(scene, pizza);
    const offset = { x: width * 0.43, y: -width * 0.33 };
    dial.root.setPosition(offset.x, offset.y);
    halo.setPosition(offset.x, offset.y);
    const root = this.own(
      scene.add
        .container(x, y, [glow, picture.root, ...smoke, halo, dial.root])
        .setDepth(slot === 0 ? 2 : 1),
    );
    const center = { x: x + offset.x, y: y + offset.y };
    return { root, picture, glow, halo, smoke, dial, center, signal: null };
  }

  private takeOut(pizza: BakingPizza): void {
    if (this.explain(pizza)) return;
    const result = this.round.takeOut(pizza.id);
    const view = this.views.get(pizza);
    if (!result || !view) return;
    this.show(result, view.root);
    if (result === 'raw') {
      this.scene.tweens.add({
        targets: view.root,
        x: { from: view.root.x - 5, to: view.root.x },
        duration: 70,
        repeat: 2,
        onComplete: () => view.root.setX(SLOTS[pizza.slot]!.x),
      });
      return;
    }
    this.views.delete(pizza);
    for (const part of [view.glow, view.halo, ...view.smoke]) part.setVisible(false);
    if (result === 'burnt') {
      dropPizza(this.scene, view.root.setDepth(3));
      return;
    }
    sendPizza(this.scene, view.root, navX('finish'));
  }

  private show(result: Timing, { x, y }: Point): void {
    const color =
      result === 'hit' ? TEXT.goodLight : result === 'burnt' ? TEXT.badLight : TEXT.yellow;
    this.notice.show(t(`oven.${result}`), { x, y: y - 95 }, color);
  }
}
