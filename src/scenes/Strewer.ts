import type { GameObjects, Scene } from 'phaser';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { isOil, isSprig, type Garnish } from '../core/ingredients';
import type { Round } from '../core/round';
import { Hold, type Scattered, type Stroke } from '../core/strew';
import { addImage } from '../images';
import { VARIANT } from '../variante';
import { speaker, type Sound } from '../sound';
import { t } from '../texts';
import type { ExtraShelf } from './ExtraShelf';
import { Fresh } from './Fresh';
import type { Own } from './look';
import type { Notice } from './Notice';
import type { PizzaPicture } from './PizzaPicture';

/** In der Hand ist eine Flasche größer und über der Pizza gekippt. */
const HELD = { scale: 1.22, angle: -40, tiltMs: 90 };
/** Blätter und Hobel hält die Hand als Büschel, dort, wo sie herausfallen. */
const BUNCH = { x: -20, y: -18, scale: 1.55 };
/** Vom Finger aus landet dort das Extra. So verdeckt er es nicht. */
export const TIP = { x: -36, y: -33 };
/** So nah an der Mitte der Pizza kippt die Hand die Flasche. */
const NEAR = 150;
/** Von selbst: so schnell ist die Hand über der Pizza und einmal darüber hinweg. */
const FLY_MS = 110;
const SCATTER_MS = 640;
const BACK_MS = 160;
/** Bis das Letzte aus der Hand auf der Pizza liegt. */
const LANDING_MS = 220;
/** So oft klingt es, solange etwas herauskommt. */
const SOUNDS: Record<'oil' | 'spice' | 'sprig', { sound: Sound; everyMs: number }> = {
  oil: { sound: 'oil', everyMs: 150 },
  spice: { sound: 'shake', everyMs: 105 },
  sprig: { sound: 'garnish', everyMs: 170 },
};
const typeOf = (kind: Garnish) => (isSprig(kind) ? 'sprig' : isOil(kind) ? 'oil' : 'spice');
/** Nach einer Unterbrechung soll nicht auf einmal alles herausfallen. */
const MAX_STEP_MS = 50;

/** Ein Zug und was davon schon zu sehen ist. */
interface Flow {
  readonly stroke: Stroke;
  readonly fresh: Fresh;
}

/** Ein Finger, der ein Extra hält. */
interface Hand {
  readonly kind: Garnish;
  readonly press: Press;
  at: Point;
  /** Seit dem letzten Bild des Spiels bewegt, in Punkten. */
  way: number;
  /** Punkte je Millisekunde. */
  speed?: number;
  view: GameObjects.Image | null;
  flow: Flow | null;
  over: boolean;
  readonly hold: Hold;
}

/** Eine Hand, die ein Extra von selbst verteilt. */
interface Helper extends Flow {
  readonly kind: Garnish;
  readonly view: GameObjects.Image;
  readonly path: Scattered['path'];
  elapsed: number;
}

/** Der eine Handgriff für alle Extras: Man zieht sie über die Pizza, und sie landen auf dem Weg. */
export class Strewer {
  private readonly hands = new Map<number, Hand>();
  private helpers: readonly Helper[] = [];
  /** Was gerade nicht an seinem Platz ist, auch auf dem Rückweg. */
  private readonly away = new Map<Garnish, GameObjects.Image>();
  private readonly doubleTap = new DoubleTap<Garnish>();
  private fresh: readonly Fresh[] = [];
  private landing: readonly { fresh: Fresh; time: number }[] = [];
  private clock = 0;
  private lastSound = -Infinity;

  /**
   * @param center Mitte der Pizza
   * @param picture die Pizza, die gerade dort liegt
   */
  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly own: Own,
    private readonly shelf: ExtraShelf,
    private readonly notice: Notice,
    private readonly center: Point,
    private readonly picture: () => PizzaPicture | null,
  ) {}

  isAway(kind: Garnish): boolean {
    return this.away.has(kind);
  }

  press(pointer: number, kind: Garnish, at: Point, time: number, noticeAt: Point): void {
    const { current } = this.round.board;
    const held = [...this.hands.values()].some((hand) => hand.kind === kind);
    if (!current || !this.picture() || held || this.away.has(kind)) return;
    if (current.garnishes.includes(kind)) {
      this.notice.show(t('finish.garnished'), noticeAt);
      return;
    }
    const press = new Press(at, time);
    const hold = new Hold(at);
    const hand = { kind, press, at, way: 0, view: null, flow: null, over: false, hold };
    this.hands.set(pointer, hand);
  }

  move(pointer: number, at: Point): void {
    const hand = this.hands.get(pointer);
    if (!hand) return;
    hand.press.move(at);
    if (hand.press.isTap) return;
    const from = hand.at;
    hand.way += Math.hypot(at.x - from.x, at.y - from.y);
    hand.at = at;
    hand.hold.move(at);
    hand.view ??= this.take(hand.kind, at);
    this.put(hand.view, hand.kind, at);
    // Ein ruhender Finger zittert. Das ist kein Zug.
    if (!hand.hold.still && VARIANT !== 'a')
      this.pull(pointer, hand, this.under(at), this.under(from));
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen. Was schon drauf ist, bleibt. */
  release(pointer: number, point: Point | null): void {
    if (point) this.move(pointer, point);
    // Mit dem letzten Stück Weg kann die Portion leer geworden sein.
    const hand = this.hands.get(pointer);
    if (!hand) return;
    this.hands.delete(pointer);
    const { kind, press, flow, view } = hand;
    if (flow) this.land(flow.fresh);
    const tip = point && this.under(point);
    if (VARIANT === 'a' && view && tip && Math.hypot(tip.x, tip.y) <= NEAR) {
      // Die Hand macht von hier aus allein weiter.
      view.destroy();
      this.away.delete(kind);
      this.scatter(kind, point);
    } else if (view) this.putBack(kind, view);
    else if (point && this.doubleTap.tap(kind, press.time)) this.scatter(kind);
  }

  releaseAll(): void {
    for (const pointer of [...this.hands.keys()]) this.release(pointer, null);
  }

  /** Die Pizza ist weg. Nichts davon gehört zur nächsten. */
  reset(): void {
    this.hands.clear();
    this.helpers = [];
    for (const view of this.away.values()) {
      this.scene.tweens.killTweensOf(view);
      view.destroy();
    }
    this.away.clear();
    this.fresh = [];
    this.landing = [];
  }

  update(elapsedMs: number): void {
    const ms = Math.min(elapsedMs, MAX_STEP_MS);
    this.clock += ms;
    for (const [pointer, hand] of [...this.hands]) this.hold(pointer, hand, ms);
    for (const helper of this.helpers) this.advance(helper, ms);
    this.landing = this.landing.filter(({ fresh, time }) => {
      if (time > this.clock) return true;
      fresh.land();
      return false;
    });
    this.fresh = this.fresh.filter(({ done }) => !done);
    for (const fresh of this.fresh) fresh.update();
  }

  /** Wo ein Extra landet, wenn der Finger hier ist, ab der Mitte der Pizza. */
  private under({ x, y }: Point): Point {
    return { x: x + TIP.x - this.center.x, y: y + TIP.y - this.center.y };
  }

  /** Zieht die Hand weiter. Ist sie leer, geht sie von selbst zurück. */
  private pull(pointer: number, hand: Hand, tip: Point, from: Point): void {
    const { kind, view, speed } = hand;
    const over = Math.hypot(tip.x, tip.y) <= NEAR;
    if (over !== hand.over) {
      hand.over = over;
      if (view && !isSprig(kind)) this.tilt(view, over ? HELD.angle : 0);
    }
    if (over && !hand.flow) {
      const stroke = this.round.board.startStroke(kind);
      hand.flow = stroke && this.show(stroke);
      if (stroke) this.round.strew(stroke, from, speed);
    }
    if (!hand.flow) return;
    const { stroke, fresh } = hand.flow;
    const before = stroke.length;
    const complete = this.round.strew(stroke, tip, speed);
    if (stroke.length > before) {
      fresh.add(tip);
      this.sound(kind);
    }
    if (!complete) return;
    this.hands.delete(pointer);
    this.land(fresh);
    if (view) this.putBack(kind, view);
  }

  /** Auch wer den Finger still hält, bekommt etwas heraus. */
  private hold(pointer: number, hand: Hand, ms: number): void {
    const { kind, view, at } = hand;
    if (hand.way > 0) hand.speed = hand.way / ms;
    hand.way = 0;
    const beside = hand.hold.wait(ms);
    if (!view || !hand.over || VARIANT === 'a') return;
    this.put(view, kind, at, this.clock);
    if (!beside) return;
    hand.speed = 0;
    this.pull(pointer, hand, this.under(beside), this.under(at));
  }

  /** Doppeltipp: Die Hand fährt selbst in Schlangenlinien über die Pizza. */
  private scatter(kind: Garnish, from: Point | null = null): void {
    const home = from ?? this.shelf.homeOf(kind);
    const scattered = home && this.round.scatter(kind);
    if (!home || !scattered) return;
    const { stroke, path } = scattered;
    const view = this.take(kind, home);
    if (!isSprig(kind)) this.tilt(view, HELD.angle);
    const helper = { ...this.show(stroke), kind, view, path, elapsed: 0 };
    this.helpers = [...this.helpers, helper];
  }

  private advance(helper: Helper, ms: number): void {
    const { kind, view, path, stroke, fresh } = helper;
    const last = path.length - 1;
    const indexAt = (elapsed: number) =>
      Math.min(last, Math.floor(((elapsed - FLY_MS) / SCATTER_MS) * last));
    const from = Math.max(-1, indexAt(helper.elapsed));
    helper.elapsed += ms;
    const to = indexAt(helper.elapsed);
    for (let i = from + 1; i <= to; i++) this.round.strew(stroke, path[i]!);
    const tip = path[Math.max(0, to)]!;
    const above = { x: this.center.x + tip.x - TIP.x, y: this.center.y + tip.y - TIP.y };
    if (to < 0) {
      // Noch auf dem Weg zur Pizza.
      const part = Math.min(1, ms / Math.max(ms, FLY_MS - helper.elapsed + ms));
      view.setPosition(view.x + (above.x - view.x) * part, view.y + (above.y - view.y) * part);
      return;
    }
    fresh.add(tip);
    this.sound(kind);
    this.put(view, kind, above, this.clock);
    if (to < last) return;
    this.helpers = this.helpers.filter((other) => other !== helper);
    this.land(fresh);
    this.putBack(kind, view);
  }

  private show(stroke: Stroke): Flow {
    const fresh = new Fresh(this.scene, this.picture()!, stroke);
    this.fresh = [...this.fresh, fresh];
    return { stroke, fresh };
  }

  /** Gleich liegt alles, dann darf es ins gemalte Bild. */
  private land(fresh: Fresh): void {
    this.landing = [...this.landing, { fresh, time: this.clock + LANDING_MS }];
  }

  private take(kind: Garnish, { x, y }: Point): GameObjects.Image {
    const scale = isSprig(kind) ? BUNCH.scale : HELD.scale;
    const view = this.own(addImage(this.scene, kind, x, y, scale).setDepth(6));
    this.away.set(kind, view);
    return view;
  }

  private tilt(view: GameObjects.Image, angle: number): void {
    this.scene.tweens.add({ targets: view, angle, duration: HELD.tiltMs });
  }

  /** @param shaking die Zeit, solange die Hand streut. Öl fließt ohne Schütteln. */
  private put(view: GameObjects.Image, kind: Garnish, { x, y }: Point, shaking = 0): void {
    const type = typeOf(kind);
    const shake = Math.sin(shaking / 14) * { oil: 0, spice: 5, sprig: 3 }[type];
    const off = type === 'sprig' ? BUNCH : { x: 0, y: 0 };
    view.setPosition(x + off.x + shake * 0.64, y + off.y + shake * 0.77);
  }

  private putBack(kind: Garnish, view: GameObjects.Image): void {
    const { scene, shelf, away } = this;
    scene.tweens.killTweensOf(view);
    scene.tweens.add({
      targets: view,
      ...shelf.homeOf(kind),
      angle: 0,
      scale: isSprig(kind) ? view.scale : view.scale * (shelf.scale / HELD.scale),
      duration: BACK_MS,
      ease: 'Quad.easeOut',
      onComplete: () => {
        view.destroy();
        away.delete(kind);
        if (!isSprig(kind)) speaker.play('glass');
      },
    });
  }

  private sound(kind: Garnish): void {
    const { sound, everyMs } = SOUNDS[typeOf(kind)];
    if (this.clock - this.lastSound < everyMs) return;
    this.lastSound = this.clock;
    speaker.play(sound);
  }
}
