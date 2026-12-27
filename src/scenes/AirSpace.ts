import type { GameObjects, Scene } from 'phaser';
import { DoubleTap, Press } from '../core/doubleTap';
import { FIELD, itemAt, positionOf, type Flying, type Point } from '../core/flight';
import type { Round, Slice } from '../core/round';
import { addImage } from '../images';
import { HEIGHT, PIXELS } from '../screen';
import { speaker } from '../sound';
import type { Bowls } from './Bowls';
import { LIGHT, MOLD_GREEN, type onLayer } from './look';
import { Trails } from './Trails';

/** Kleinere Bewegungen sind das Zittern eines ruhenden Fingers. */
const MIN_MOVE = 4;
/** So weit darf der zweite Tipp neben dem ersten liegen. */
const SAME_SPOT = 60;
/** Ab dieser Länge ist ein Wisch zu hören. */
const WHOOSH_LENGTH = 45;
/** Nach einer Pause dieser Dauer beginnt ein neuer Wisch, auch ohne den Finger zu heben. */
const WHOOSH_PAUSE_MS = 120;
const SPLIT_MS = 110;
const DROP_MS = 260;

interface Swipe {
  /** Bis hierher ist schon geschnitten. */
  from: Point;
  press: Press;
  /** Länge des laufenden Wischs und Zeit der letzten Bewegung. */
  length: number;
  movedAt: number;
  /** Die Zutat, auf die der Finger aufgesetzt hat. */
  item: Flying | null;
  /** So viele Zutaten hat dieser Zug schon getroffen. */
  hits: number;
}

/** Die freie Fläche: fliegende Zutaten, Wischspur und Hälften, die in ihre Schale fallen. */
export class AirSpace {
  private readonly views = new Map<number, GameObjects.Image>();
  private readonly swipes = new Map<number, Swipe>();
  private readonly doubleTap = new DoubleTap<Flying>();
  private lastTap: Point = { x: 0, y: 0 };
  private readonly trails: Trails;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly own: ReturnType<typeof onLayer>,
    private readonly bowls: Bowls,
    private readonly on: {
      slice: (slice: Slice, point: Point) => void;
      /** Die Hälften sind in ihrer Schale angekommen. */
      land: () => void;
    },
  ) {
    this.trails = new Trails(scene, own);
  }

  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): void {
    this.swipes.set(pointer, {
      from: point,
      press: new Press(point, timeStamp),
      length: 0,
      movedAt: 0,
      // Oben auf den Bestellzetteln kann nur ein Wisch beginnen.
      item: point.y < FIELD.top ? null : this.itemAt(point, timeStamp),
      hits: 0,
    });
    this.trails.start(pointer, point);
  }

  move(pointer: number, point: Point): void {
    const swipe = this.swipes.get(pointer);
    if (!swipe) return;
    const { from } = swipe;
    swipe.press.move(point);
    // Ein leicht verrutschter Tipp schneidet nicht. Wird es ein Wisch, zählt er ab dem Aufsetzpunkt.
    if (swipe.press.isTap || Math.hypot(point.x - from.x, point.y - from.y) < MIN_MOVE) return;
    swipe.from = point;
    this.whoosh(swipe, Math.hypot(point.x - from.x, point.y - from.y));
    this.trails.move(pointer, point);
    const across = Math.abs(point.x - from.x) > Math.abs(point.y - from.y);
    const slices = this.round.slice(from, point, swipe.hits);
    swipe.hits += slices.filter(({ hit }) => hit > 0).length;
    this.show(slices, across);
  }

  private whoosh(swipe: Swipe, distance: number): void {
    const { now } = this.scene.time;
    if (now - swipe.movedAt > WHOOSH_PAUSE_MS) swipe.length = 0;
    swipe.movedAt = now;
    const before = swipe.length;
    swipe.length += distance;
    if (before < WHOOSH_LENGTH && swipe.length >= WHOOSH_LENGTH) speaker.play('whoosh');
  }

  private show(slices: Slice[], across: boolean): void {
    for (const slice of slices) {
      this.on.slice(slice, positionOf(slice.item));
      this.cut(slice, across);
    }
  }

  release(pointer: number, point: Point | null): void {
    if (point) this.move(pointer, point);
    const swipe = this.swipes.get(pointer);
    this.swipes.delete(pointer);
    this.trails.release(pointer);
    if (!point || !swipe?.item || !swipe.press.isTap) return;
    const { item, press } = swipe;
    this.lastTap = press.start;
    // Inzwischen kann sie ein anderer Finger geschnitten haben.
    if (!this.round.flying.includes(item)) return;
    if (this.doubleTap.tap(item, press.time)) this.show(this.round.cut([item]), true);
  }

  /** Beim zweiten Tipp an derselben Stelle zählt die Zutat des ersten, auch wenn sie weitergeflogen ist. */
  private itemAt(point: Point, time: number): Flying | null {
    const first = this.doubleTap.pending(time);
    const near = Math.hypot(point.x - this.lastTap.x, point.y - this.lastTap.y) <= SAME_SPOT;
    if (first && near && this.round.flying.includes(first)) return first;
    return itemAt(this.round.flying, point);
  }

  releaseAll(): void {
    this.swipes.clear();
    this.trails.releaseAll();
  }

  update(): void {
    const flying = new Set(this.round.flying.map((item) => item.id));
    for (const [id, view] of this.views) {
      if (flying.has(id)) continue;
      view.destroy();
      this.views.delete(id);
    }
    for (const item of this.round.flying) {
      let view = this.views.get(item.id);
      if (!view) {
        view = this.own(addImage(this.scene, item.kind, 0, 0).setDepth(1));
        this.views.set(item.id, view);
      }
      const { x, y } = positionOf(item);
      view.setPosition(x, y).setAngle(item.spin * Math.max(0, item.age));
    }
    this.trails.update();
  }

  /** Zwei Hälften trennen sich und fallen in ihre Schale, aus einer vollen aus dem Bild. */
  private cut({ item, added }: Slice, across: boolean): void {
    const { scene, bowls } = this;
    const { x, y } = positionOf(item);
    const { kind } = item;
    this.splat(x, y, kind === 'mold' ? MOLD_GREEN : LIGHT);
    if (kind === 'mold') return;
    bowls.expect(kind, added);
    for (const side of [-1, 1]) {
      const half = this.own(
        addImage(scene, kind, x, y)
          .setAngle(item.spin * item.age)
          .setDepth(6),
      );
      const { width, height } = half.frame;
      if (across) half.setCrop(0, side < 0 ? 0 : height / 2, width, height / 2);
      else half.setCrop(side < 0 ? 0 : width / 2, 0, width / 2, height);
      const drop =
        added > 0
          ? {
              ...bowls.centerOf(kind),
              scale: bowls.scale / PIXELS,
              angle: 0,
              duration: DROP_MS,
            }
          : { x: x + side * 30, y: HEIGHT + 80, angle: side * 90, duration: 420 };
      scene.tweens.add({
        targets: half,
        x: x + (across ? 0 : side * 16),
        y: y + (across ? side * 14 : 0),
        duration: SPLIT_MS,
        onComplete: () =>
          scene.tweens.add({
            targets: half,
            ...drop,
            ease: 'Quad.easeIn',
            onComplete: () => {
              half.destroy();
              if (side < 0 || added === 0) return;
              bowls.land(kind, added);
              this.on.land();
            },
          }),
      });
    }
  }

  private splat(x: number, y: number, color: number): void {
    const ring = this.own(addImage(this.scene, 'splash', x, y).setTint(color).setDepth(6));
    this.scene.tweens.add({
      targets: ring,
      scale: 2.6 / PIXELS,
      alpha: 0,
      duration: 220,
      onComplete: () => ring.destroy(),
    });
  }
}
