import type { GameObjects, Scene } from 'phaser';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { isOil, type Seasoning } from '../core/ingredients';
import type { Round } from '../core/round';
import { BURSTS, burst, PORTION, Pour, SPOTS, wander, type Drop, type Splash } from '../core/season';
import type { Ticket } from '../core/tickets';
import { addImage } from '../images';
import { createCanvas, release } from '../pizza/canvas';
import { FIELD } from '../pizza/relief';
import { bitColor, drawDrop, type SeasonPens } from '../pizza/season';
import { speaker } from '../sound';
import { type onLayer } from './look';
import type { Notice } from './Notice';
import type { PizzaPicture } from './PizzaPicture';

/** a: über die Pizza ziehen, b: loslassen und der Rest geht von selbst, c: tippen. */
export const MODE = (document.documentElement.dataset.variante ?? 'a') as 'a' | 'b' | 'c';

const HELD = 1.22;
const TILT = -40;
/** Dort landet das Öl, vom Finger aus: an der Öffnung der gekippten Flasche. So bleibt es sichtbar. */
const TIP = { x: -36, y: -33 };
const SHARP = 2;
const FLY_MS = 110;
const WANDER_MS = 640;
const BURST_GAP_MS = 120;
/** So oft klingt es, solange etwas herauskommt. */
const SOUND_GAP_MS = { oil: 150, spice: 105 };

interface Hand {
  kind: Seasoning;
  press: Press;
  view: GameObjects.Image;
  at: Point;
  time: number;
  pour: Pour | null;
  live: Live | null;
  flowing: boolean;
  tilted: boolean;
}

interface Auto {
  kind: Seasoning;
  ticket: Ticket;
  view: GameObjects.Image;
  points: readonly Point[];
  pour: Pour;
  live: Live;
  elapsed: number;
}

let textures = 0;

/** Was gerade erst auf der Pizza landet, bis das gemalte Bild es enthält. */
class Live {
  private readonly pens: SeasonPens;
  private readonly pen: CanvasRenderingContext2D;
  private readonly refresh: () => void;
  private dirty = false;
  private shown = 0;

  constructor(
    private readonly scene: Scene,
    private readonly picture: PizzaPicture,
    readonly splash: Splash,
  ) {
    const side = FIELD * SHARP;
    const layer = () => {
      const [, pen] = createCanvas(side);
      pen.scale(SHARP, SHARP);
      pen.translate(FIELD / 2, FIELD / 2);
      return pen;
    };
    this.pens = { oil: layer(), bits: layer() };
    const key = `season-${textures++}`;
    const texture = scene.textures.createCanvas(key, side, side)!;
    this.pen = texture.context;
    this.refresh = () => texture.refresh();
    const image = scene.add.image(0, 0, key).setScale(1 / SHARP);
    image.once('destroy', () => {
      scene.textures.remove(key);
      release(this.pens.oil.canvas, this.pens.bits.canvas);
      this.dirty = false;
    });
    picture.add([image], ({ splashes = [] }) => splashes.includes(splash));
  }

  /** Bringt alles Neue auf die Pizza. Krümel fallen ein Stück, Öl fließt sofort. */
  add(tip: Point): void {
    const { splash } = this;
    const { kind, drops } = splash;
    for (; this.shown < drops.length; this.shown++) {
      const drop = drops[this.shown]!;
      if (isOil(kind)) this.stamp(drop);
      else this.fall(drop, tip);
    }
  }

  update(): void {
    if (!this.dirty) return;
    this.dirty = false;
    const { pen, pens } = this;
    const side = FIELD * SHARP;
    pen.clearRect(0, 0, side, side);
    pen.globalAlpha = 0.86;
    pen.drawImage(pens.oil.canvas, 0, 0);
    pen.globalAlpha = 1;
    pen.drawImage(pens.bits.canvas, 0, 0);
    this.refresh();
  }

  private stamp(drop: Drop): void {
    drawDrop(this.pens, this.splash.kind, drop, true);
    this.dirty = true;
  }

  private fall(drop: Drop, tip: Point): void {
    const { scene, picture, splash } = this;
    const color = parseInt(bitColor(splash.kind, drop).slice(1), 16);
    const root = picture.root;
    const crumb = scene.add
      .rectangle(tip.x + (drop.x - tip.x) * 0.35, tip.y + (drop.y - tip.y) * 0.35 - 12, drop.size * 2.4, drop.size * 1.4, color)
      .setRotation(drop.turn)
      .setScale(1.25);
    root.add(crumb);
    scene.tweens.add({
      targets: crumb,
      x: drop.x,
      y: drop.y,
      scale: 1,
      duration: 110 + drop.tone * 80,
      ease: 'Quad.easeIn',
      onComplete: () => {
        crumb.destroy();
        this.stamp(drop);
      },
    });
  }
}

/** Öle und Gewürze an der Station Fertig, in drei Handgriffen zum Vergleichen. */
export class Seasoner {
  /** In der Hand, der Platz auf dem Tresen ist so lange leer. */
  readonly away = new Set<Seasoning>();
  selected: Seasoning | null = null;
  private readonly hands = new Map<number, Hand>();
  private readonly doubleTap = new DoubleTap<Seasoning>();
  private autos: Auto[] = [];
  private lives: Live[] = [];
  private bursts: { at: number; run: () => void }[] = [];
  private clock = 0;
  private lastSound = -Infinity;
  private hints = 0;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly own: ReturnType<typeof onLayer>,
    private readonly notice: Notice,
    private readonly center: Point,
    private readonly picture: () => PizzaPicture | null,
    private readonly homeOf: (kind: Seasoning) => Point | null,
  ) {}

  press(pointer: number, kind: Seasoning, at: Point, time: number): void {
    const { current } = this.round.board;
    if (!current || this.away.has(kind)) return;
    if (current.garnishes.includes(kind)) return this.notice.show('Ist schon drauf', { x: this.center.x, y: 215 });
    const view = this.take(kind, at).setVisible(false);
    this.away.delete(kind);
    this.hands.set(pointer, {
      kind, view, at, time, press: new Press(at, time), pour: null, live: null, flowing: false, tilted: false,
    });
  }

  /** Ist eine Flasche ausgewählt, gehört ein Tipp auf die Pizza ihr. */
  tapPizza(at: Point): boolean {
    const { selected, round } = this;
    if (MODE !== 'c' || !selected || !round.board.current) return false;
    this.squirt(selected, { x: at.x - this.center.x, y: at.y - this.center.y });
    return true;
  }

  move(pointer: number, at: Point, time: number): void {
    const hand = this.hands.get(pointer);
    if (!hand) return;
    hand.press.move(at);
    const ms = Math.max(1, time - hand.time);
    const speed = Math.hypot(at.x - hand.at.x, at.y - hand.at.y) / ms;
    hand.at = at;
    hand.time = time;
    if (hand.press.isTap) return;
    this.away.add(hand.kind);
    hand.view.setVisible(true).setPosition(at.x, at.y);
    if (MODE === 'a') this.flow(hand, speed);
  }

  release(pointer: number, point: Point | null, time: number): void {
    const hand = this.hands.get(pointer);
    if (!hand) return;
    if (point) this.move(pointer, point, time);
    if (!this.hands.delete(pointer)) return;
    const { kind, press, view } = hand;
    if (hand.pour) this.settle(hand);
    if (point && press.isTap) {
      const twice = this.doubleTap.tap(kind, press.time);
      if (twice) {
        this.selected = null;
        view.destroy();
        if (MODE === 'c') this.squirtAll(kind);
        else this.start(kind, this.homeOf(kind) ?? point);
        return;
      }
      if (MODE === 'c') this.select(this.selected === kind ? null : kind);
    } else if (point && this.isOverPizza(point)) {
      if (MODE === 'b') {
        view.destroy();
        this.start(kind, point);
        return;
      }
      if (MODE === 'c') {
        this.select(kind);
        this.squirt(kind, this.landing(point));
      }
    }
    this.putBack(kind, view);
  }

  /** Beim Einpacken und beim Wechsel der Station. */
  releaseAll(): void {
    for (const [pointer, hand] of [...this.hands]) this.release(pointer, null, hand.time);
  }

  /** Die Pizza ist weg. Was noch läuft, hört auf. */
  reset(): void {
    this.releaseAll();
    for (const { kind, view } of this.autos) this.putBack(kind, view);
    this.autos = [];
    this.bursts = [];
    this.lives = [];
    this.selected = null;
  }

  update(ms: number): void {
    this.clock += ms;
    for (const hand of this.hands.values()) this.hold(hand, ms);
    for (const auto of [...this.autos]) this.advance(auto, ms);
    for (const next of this.bursts.filter(({ at }) => at <= this.clock)) next.run();
    this.bursts = this.bursts.filter(({ at }) => at > this.clock);
    for (const live of this.lives) live.update();
  }

  private select(kind: Seasoning | null): void {
    this.selected = kind;
    if (kind && this.hints++ < 2) this.notice.show('Auf die Pizza tippen', { x: this.center.x, y: 215 });
  }

  private landing({ x, y }: Point): Point {
    return { x: x + TIP.x - this.center.x, y: y + TIP.y - this.center.y };
  }

  private isOverPizza({ x, y }: Point): boolean {
    return Math.hypot(x - this.center.x, y - this.center.y) <= 166;
  }

  private take(kind: Seasoning, { x, y }: Point): GameObjects.Image {
    this.away.add(kind);
    return this.own(addImage(this.scene, kind, x, y, HELD).setDepth(6));
  }

  private live(splash: Splash): Live {
    const live = new Live(this.scene, this.picture()!, splash);
    this.lives.push(live);
    return live;
  }

  /** a: Öl und Gewürz folgen dem Finger. */
  private flow(hand: Hand, speed: number): void {
    const { kind, view, at } = hand;
    const tip = this.landing(at);
    const near = Math.hypot(tip.x, tip.y) <= 150;
    if (near !== hand.tilted) {
      hand.tilted = near;
      this.scene.tweens.add({ targets: view, angle: near ? TILT : 0, duration: 90 });
    }
    if (!near) {
      hand.pour?.lift();
      hand.flowing = false;
      return;
    }
    const { board } = this.round;
    if (!hand.pour) {
      hand.pour = new Pour(kind);
      hand.live = this.live(hand.pour.splash);
    }
    const before = hand.pour.length;
    hand.pour.to(tip, speed);
    hand.live!.add(tip);
    const gained = hand.pour.length - before;
    hand.flowing = gained > 0;
    if (gained > 0) this.sound(kind);
    if (board.pour(kind, gained / PORTION) < 1) return;
    this.complete(kind);
    for (const [pointer, other] of this.hands) if (other === hand) this.hands.delete(pointer);
    this.settle(hand);
    this.putBack(kind, view);
  }

  /** Auch wer den Finger still hält, bekommt etwas heraus. Der Streuer wackelt dabei. */
  private hold(hand: Hand, ms: number): void {
    const { view, at, pour, kind } = hand;
    if (!pour || !hand.tilted) return;
    const shake = isOil(kind) ? 0 : Math.sin(this.clock / 14) * 5;
    view.setPosition(at.x + shake * 0.64, at.y + shake * 0.77);
    if (!hand.flowing) {
      const angle = this.clock / 60;
      const way = ms * 0.12;
      hand.at = { x: at.x + Math.cos(angle) * way, y: at.y + Math.sin(angle) * way };
      this.flow(hand, 0.1);
    }
    hand.flowing = false;
  }

  private settle({ pour }: { pour: Pour | null }): void {
    if (!pour || !pour.splash.drops.length) return;
    this.round.board.addSplash(pour.splash);
    // Bis die letzten Krümel gelandet sind.
    this.bursts.push({ at: this.clock + 200, run: () => (pour.splash.settled = true) });
  }

  /** b und Doppeltipp: Die Flasche fährt selbst in Schlangenlinien über die Pizza. */
  private start(kind: Seasoning, from: Point): void {
    const { current } = this.round.board;
    if (!current) return;
    const { points, length } = wander();
    const view = this.take(kind, from);
    const first = points[0]!;
    this.scene.tweens.add({
      targets: view,
      x: this.center.x + first.x - TIP.x,
      y: this.center.y + first.y - TIP.y,
      angle: TILT,
      duration: FLY_MS,
    });
    const pour = new Pour(kind, length);
    const auto = { kind, ticket: current.ticket, view, points, pour, live: this.live(pour.splash), elapsed: -FLY_MS };
    this.autos.push(auto);
    this.round.board.addSplash(pour.splash);
    this.complete(kind);
  }

  private advance(auto: Auto, ms: number): void {
    const { kind, view, points, pour, live } = auto;
    const before = Math.max(0, auto.elapsed);
    auto.elapsed += ms;
    if (auto.elapsed <= 0) return;
    const last = points.length - 1;
    const [from, to] = [before, auto.elapsed].map((time) => Math.min(last, (time / WANDER_MS) * last));
    for (let i = Math.floor(from!); i <= Math.floor(to!); i++) pour.to(points[i]!, 0.9);
    const tip = points[Math.floor(to!)]!;
    live.add(tip);
    this.sound(kind);
    const shake = isOil(kind) ? 0 : Math.sin(this.clock / 14) * 5;
    view.setPosition(this.center.x + tip.x - TIP.x + shake * 0.64, this.center.y + tip.y - TIP.y + shake * 0.77);
    if (auto.elapsed < WANDER_MS) return;
    this.autos = this.autos.filter((other) => other !== auto);
    this.bursts.push({ at: this.clock + 200, run: () => (pour.splash.settled = true) });
    this.putBack(kind, view);
  }

  /** c: ein Spritzer oder eine Prise genau dorthin. */
  private squirt(kind: Seasoning, at: Point): void {
    const { board } = this.round;
    if (!board.current || board.current.garnishes.includes(kind)) return;
    const splash = burst(kind, at);
    const live = this.live(splash);
    const view = this.own(
      addImage(this.scene, kind, this.center.x + at.x - TIP.x + 8, this.center.y + at.y - TIP.y + 8, HELD)
        .setDepth(6)
        .setAngle(TILT),
    );
    this.scene.tweens.add({
      targets: view,
      x: view.x - 10,
      y: view.y - 10,
      duration: 60,
      yoyo: true,
      onComplete: () => {
        this.scene.tweens.add({ targets: view, alpha: 0, duration: 120, onComplete: () => view.destroy() });
      },
    });
    live.add(at);
    speaker.play(isOil(kind) ? 'squirt' : 'shake');
    board.addSplash(splash);
    this.bursts.push({ at: this.clock + 220, run: () => (splash.settled = true) });
    if (board.pour(kind, 1 / BURSTS) < 1) return;
    this.selected = null;
    this.complete(kind);
  }

  private squirtAll(kind: Seasoning): void {
    const { current } = this.round.board;
    if (!current) return;
    const left = Math.round((1 - (current.poured[kind] ?? 0)) * BURSTS);
    SPOTS.slice(BURSTS - left).forEach((spot, i) => {
      this.bursts.push({ at: this.clock + i * BURST_GAP_MS, run: () => this.squirt(kind, spot) });
    });
  }

  private complete(kind: Seasoning): void {
    this.round.garnish(kind);
  }

  private sound(kind: Seasoning): void {
    const gap = isOil(kind) ? SOUND_GAP_MS.oil : SOUND_GAP_MS.spice;
    if (this.clock - this.lastSound < gap) return;
    this.lastSound = this.clock;
    speaker.play(isOil(kind) ? 'oil' : 'shake');
  }

  private putBack(kind: Seasoning, view: GameObjects.Image): void {
    const home = this.homeOf(kind);
    if (!view.visible || !home) {
      view.destroy();
      this.away.delete(kind);
      return;
    }
    this.scene.tweens.killTweensOf(view);
    this.scene.tweens.add({
      targets: view,
      ...home,
      angle: 0,
      scale: view.scale * (0.93 / HELD),
      duration: 160,
      ease: 'Quad.easeOut',
      onComplete: () => {
        view.destroy();
        this.away.delete(kind);
        speaker.play('glass');
      },
    });
  }
}
