import type { GameObjects, Scene } from 'phaser';
import { DoubleTap, Press } from '../core/doubleTap';
import {
  FIELD,
  itemAt,
  positionOf,
  type Flying,
  type FlyingKind,
  type Point,
} from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Round, Slice } from '../core/round';
import { speaker } from '../sound';
import { ICONS } from './look';
import { PIZZA_SPOT, TOPPING_SIZE, toppingSpot } from './pizza';

const ICON_SIZE = 48;
/** Kleinere Bewegungen sind das Zittern eines ruhenden Fingers. */
const MIN_MOVE = 4;
/** So weit darf der zweite Tipp neben dem ersten liegen. */
const SAME_SPOT = 60;
/** Ab dieser Länge ist ein Wisch zu hören. */
const WHOOSH_LENGTH = 45;
/** Nach einer Pause dieser Dauer beginnt ein neuer Wisch, auch ohne den Finger zu heben. */
const WHOOSH_PAUSE_MS = 120;
const TRAIL_MS = 140;
const SPLIT_MS = 110;
const DROP_MS = 260;

const iconOf = (kind: FlyingKind) => (kind === 'mold' ? '🦠' : ICONS[kind]);

interface TrailPoint extends Point {
  time: number;
}

interface Swipe {
  /** Bis hierher ist schon geschnitten. */
  from: Point;
  press: Press;
  /** Länge des laufenden Wischs und Zeit der letzten Bewegung. */
  length: number;
  movedAt: number;
  /** Die Zutat, auf die der Finger aufgesetzt hat. */
  item: Flying | null;
}

/** Die freie Fläche: fliegende Zutaten, Wischspur und Hälften, die auf die Pizza fallen. */
export class AirSpace {
  private readonly views = new Map<number, GameObjects.Text>();
  private readonly swipes = new Map<number, Swipe>();
  private readonly doubleTap = new DoubleTap<Flying>();
  private lastTap: Point = { x: 0, y: 0 };
  private trails: TrailPoint[][] = [];
  private readonly current = new Map<number, TrailPoint[]>();
  private readonly trail: GameObjects.Graphics;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly onSlice: (slices: Slice[]) => void,
    /** Die Hälften sind auf der Pizza angekommen. */
    private readonly onLanded: (kind: Ingredient, index: number) => void,
  ) {
    const height = FIELD.bottom - FIELD.top;
    scene.add.rectangle(195, FIELD.top + height / 2, 378, height, 0x8f2a1a);
    this.trail = scene.add.graphics().setDepth(6);
  }

  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): void {
    this.swipes.set(pointer, {
      from: point,
      press: new Press(point, timeStamp),
      length: 0,
      movedAt: 0,
      item: this.itemAt(point, timeStamp),
    });
    const points = [{ ...point, time: this.scene.time.now }];
    this.current.set(pointer, points);
    this.trails.push(points);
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
    this.current.get(pointer)?.push({ ...point, time: this.scene.time.now });
    const across = Math.abs(point.x - from.x) > Math.abs(point.y - from.y);
    this.show(this.round.slice(from, point), across);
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
    if (slices.length === 0) return;
    // Die Zutaten dieses Zugs liegen schon in der Runde, die erste davon an dieser Stelle.
    let index = this.round.toppings.length - slices.filter((slice) => slice.landed).length;
    for (const slice of slices) this.cut(slice, across, slice.landed ? index++ : null);
    this.onSlice(slices);
  }

  release(pointer: number, point: Point | null): void {
    if (point) this.move(pointer, point);
    const swipe = this.swipes.get(pointer);
    this.swipes.delete(pointer);
    this.current.delete(pointer);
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
    this.current.clear();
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
        view = this.createIcon(item.kind).setDepth(1);
        this.views.set(item.id, view);
      }
      const { x, y } = positionOf(item);
      view.setPosition(x, y).setAngle(item.spin * Math.max(0, item.age));
    }
    this.drawTrails();
  }

  private createIcon(kind: FlyingKind): GameObjects.Text {
    return this.scene.add
      .text(0, 0, iconOf(kind), { fontSize: `${ICON_SIZE}px`, resolution: 3 })
      .setOrigin(0.5);
  }

  private drawTrails(): void {
    const { now } = this.scene.time;
    const held = new Set(this.current.values());
    this.trail.clear();
    this.trails = this.trails.filter((points) => {
      while (points[0] && now - points[0].time > TRAIL_MS) points.shift();
      points.slice(1).forEach((point, i) => {
        const before = points[i]!;
        this.trail
          .lineStyle(((i + 1) / points.length) * 9, 0xffffff, 0.85)
          .lineBetween(before.x, before.y, point.x, point.y);
      });
      return points.length > 0 || held.has(points);
    });
  }

  /** Zwei Hälften trennen sich und fallen auf die Pizza, ohne Boden aus dem Bild. */
  private cut({ item }: Slice, across: boolean, index: number | null): void {
    const { scene } = this;
    const { x, y } = positionOf(item);
    const { kind } = item;
    this.splat(x, y, kind === 'mold' ? 0x7ddb4a : 0xffffff);
    if (kind === 'mold') return;
    const spot = index === null ? null : toppingSpot(index);
    for (const side of [-1, 1]) {
      const half = this.createIcon(kind)
        .setPosition(x, y)
        .setAngle(item.spin * item.age)
        .setDepth(6);
      const { width, height } = half.frame;
      if (across) half.setCrop(0, side < 0 ? 0 : height / 2, width, height / 2);
      else half.setCrop(side < 0 ? 0 : width / 2, 0, width / 2, height);
      const drop = spot
        ? {
            x: PIZZA_SPOT.x + spot.x,
            y: PIZZA_SPOT.y + spot.y,
            scale: TOPPING_SIZE / ICON_SIZE,
            angle: 0,
            duration: DROP_MS,
          }
        : { x: x + side * 30, y: 900, angle: side * 90, duration: 420 };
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
              if (side > 0 && index !== null) this.onLanded(kind, index);
            },
          }),
      });
    }
  }

  private splat(x: number, y: number, color: number): void {
    const ring = this.scene.add.circle(x, y, 14).setStrokeStyle(5, color).setDepth(6);
    this.scene.tweens.add({
      targets: ring,
      scale: 2.6,
      alpha: 0,
      duration: 220,
      onComplete: () => ring.destroy(),
    });
  }
}
