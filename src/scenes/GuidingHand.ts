import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { FirstStep } from '../core/firstSteps';
import { addImage, type ImageName } from '../images';
import { LIGHT } from './look';

/** So lange lässt sie dem Spieler Zeit, es selbst zu tun. */
const DELAY_MS = 1200;
/** Über allem im Spiel, unter dem Pause-Menü und den Hinweisen. */
const DEPTH = 30;
/** Die Fingerspitze im Bild, als Anteil an seiner Größe. */
const TIP = { x: 21.5 / 66, y: 9 / 84 };
const APPEAR_MS = 180;
const TAP = { cycleMs: 1300, downMs: 380, upMs: 620, lift: 14 };
const DRAG = { gripMs: 260, movePerPoint: 3.2, holdMs: 220, fadeMs: 220, pauseMs: 350 };

/** Wo die Hand etwas vormacht. Ein Punkt heißt tippen, mehrere heißen ziehen. */
export interface Gesture {
  readonly path: readonly [Point, ...Point[]];
  /** Was sie dabei zieht. Seine Mitte liegt so weit neben dem Finger. */
  readonly item?: { readonly name: ImageName; readonly scale?: number; readonly offset?: Point };
}

const easeInOut = (part: number) => 0.5 - 0.5 * Math.cos(Math.PI * part);
const share = (value: number, from: number, length: number) =>
  Math.min(1, Math.max(0, (value - from) / length));

/** Die Hand, die neuen Spielern den nächsten Handgriff vormacht. Das Spiel läuft dabei weiter. */
export class GuidingHand {
  /** Was sie gerade vormacht, für Browser-Tests. */
  text = '';
  private key = '';
  private restedMs = 0;
  /** Finger, die gerade auf dem Bildschirm liegen. */
  private readonly touching = new Set<number>();
  private readonly hand: GameObjects.Image;
  private readonly ring: GameObjects.Arc;
  private item: GameObjects.Image | null = null;

  constructor(
    private readonly scene: Scene,
    /** Null heißt: Gerade lässt es sich nicht zeigen. */
    private readonly gestureFor: (step: FirstStep) => Gesture | null,
  ) {
    this.ring = scene.add.circle(0, 0, 1).setStrokeStyle(3, LIGHT).setDepth(DEPTH);
    this.hand = addImage(scene, 'hand', 0, 0)
      .setOrigin(TIP.x, TIP.y)
      .setDepth(DEPTH + 2);
    this.rest();
  }

  /** Solange der Spieler selbst etwas tut, bleibt sie weg. */
  press(pointer: number): void {
    this.touching.add(pointer);
    this.rest();
  }

  release(pointer: number): void {
    this.touching.delete(pointer);
  }

  releaseAll(): void {
    this.touching.clear();
  }

  private rest(): void {
    this.restedMs = 0;
    this.text = '';
    this.item?.destroy();
    this.item = null;
    this.hand.setVisible(false);
    this.ring.setVisible(false);
  }

  update(ms: number, step: FirstStep | null): void {
    const key = step ? Object.values(step).join(':') : '';
    if (key !== this.key) this.rest();
    this.key = key;
    if (!step || this.touching.size > 0) return;
    this.restedMs += ms;
    const time = this.restedMs - DELAY_MS;
    if (time < 0) return;
    const gesture = this.gestureFor(step);
    if (!gesture) return this.rest();
    this.text = key;
    if (gesture.path.length === 1) this.tap(gesture.path[0], time);
    else this.drag(gesture, time);
  }

  private tap({ x, y }: Point, time: number): void {
    const now = time % TAP.cycleMs;
    const down = easeInOut(share(now, 0, TAP.downMs)) - easeInOut(share(now, TAP.upMs, 300));
    const away = TAP.lift * (1 - down);
    this.hand
      .setVisible(true)
      .setAlpha(share(time, 0, APPEAR_MS))
      .setPosition(x + away, y + away);
    const spread = share(now, TAP.downMs, 480);
    this.ring
      .setVisible(spread > 0 && spread < 1)
      .setPosition(x, y)
      .setRadius(8 + 26 * spread)
      .setAlpha(1 - spread);
  }

  private drag({ path, item }: Gesture, time: number): void {
    const ways = path.slice(1).map((to, i) => Math.hypot(to.x - path[i]!.x, to.y - path[i]!.y));
    const moveMs = ways.reduce((sum, way) => sum + way, 0) * DRAG.movePerPoint;
    const fadeAt = DRAG.gripMs + moveMs + DRAG.holdMs;
    const now = time % (fadeAt + DRAG.fadeMs + DRAG.pauseMs);
    let left = easeInOut(share(now, DRAG.gripMs, moveMs)) * (moveMs / DRAG.movePerPoint);
    let { x, y } = path[0];
    ways.forEach((way, i) => {
      const part = Math.min(1, left / way);
      const [from, to] = [path[i]!, path[i + 1]!];
      if (left > 0) [x, y] = [from.x + (to.x - from.x) * part, from.y + (to.y - from.y) * part];
      left -= way;
    });
    const alpha = share(now, 0, APPEAR_MS) * (1 - share(now, fadeAt, DRAG.fadeMs));
    this.hand.setVisible(true).setAlpha(alpha).setPosition(x, y);
    this.ring.setVisible(false);
    if (!item) return;
    const { name, scale, offset = { x: 0, y: 0 } } = item;
    this.item ??= addImage(this.scene, name, 0, 0, scale).setDepth(DEPTH + 1);
    this.item.setPosition(x + offset.x, y + offset.y).setAlpha(alpha * 0.85);
  }
}
