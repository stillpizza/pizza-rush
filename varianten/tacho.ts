// Wegwerf-Code zu Issue 118: der echte Ofen des Spiels mit einem anderen Tacho.
import { AUTO, Game, Scale, Scene, type GameObjects } from 'phaser';
import { goodStages, STAGE_MS, STAGES, type BakingPizza } from '../src/core/oven';
import type { Ingredient } from '../src/core/ingredients';
import type { WishStage } from '../src/core/order';
import { Round } from '../src/core/round';
import { addImage, loadImages } from '../src/images';
import { HEIGHT, PIXELS, toField, useSharpCamera, WIDTH } from '../src/screen';
import { addNumber, GREEN, loadFonts, ORANGE, RED } from '../src/scenes/look';
import { OvenView } from '../src/scenes/OvenView';
import { painter, prepareGame } from '../src/scenes/PizzaPicture';

export type Variant = 'a' | 'b';

const BURNT = STAGES.length - 1;
const RADIUS = 23.5;
const SIZE = 84;
const DARK = '#17181c';

const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** So viele Stufen passen auf den Ring. Bei b endet er genau dort, wo die Pizza verkohlt. */
const stagesOn = (variant: Variant) => (variant === 'a' ? STAGES.length : BURNT);

/** Länge des Rings in Grad. Bei b berührt der Zeiger am Ende die Flamme. */
const SPAN = { a: 252, b: 228 };
/** Dort sitzt sie, 0 ist oben. */
const FLAME_ANGLE = 139;

/** Bogenmaß auf dem Ring, wie bei Phaser und Canvas von rechts aus. */
const angleOn = (variant: Variant, progress: number) =>
  ((-126 + (SPAN[variant] / stagesOn(variant)) * progress - 90) * Math.PI) / 180;

function flame(c: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0.4, -6);
  c.bezierCurveTo(1.2, -3, 4.6, -1.6, 4.4, 1.8);
  c.bezierCurveTo(4.2, 4.6, 2.2, 5.6, 0, 5.6);
  c.bezierCurveTo(-2.4, 5.6, -4.4, 4.4, -4.4, 1.6);
  c.bezierCurveTo(-4.4, -0.4, -3, -1.4, -2.4, -3);
  c.bezierCurveTo(-1.6, -2.4, -1.2, -1.8, -1, -1);
  c.bezierCurveTo(0.2, -2.2, 0.8, -4, 0.4, -6);
  c.fill();
  c.restore();
}

type Look = 'plain' | 'lit' | 'burnt';

/** Malt den Tacho ohne Zeiger, Nummer und Fortschritt. */
function paintGauge(scene: Scene, variant: Variant, wish: WishStage | null, look: Look): string {
  const name = `tacho-${variant}-${wish}-${look}`;
  if (scene.textures.exists(name)) return name;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.round(SIZE * PIXELS);
  const c = canvas.getContext('2d')!;
  c.scale(PIXELS, PIXELS);
  c.translate(SIZE / 2, SIZE / 2);
  const disc = (radius: number, color: string, alpha = 1, y = 0) => {
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, y, radius, 0, 2 * Math.PI);
    c.fill();
    c.globalAlpha = 1;
  };
  const ring = (from: number, to: number, width: number, color: string, round = false) => {
    c.lineCap = round ? 'round' : 'butt';
    c.lineWidth = width;
    c.strokeStyle = color;
    c.beginPath();
    c.arc(0, 0, RADIUS, angleOn(variant, from), angleOn(variant, to));
    c.stroke();
  };
  const lit = look === 'lit';
  if (lit) {
    disc(35, '#43d65c', 0.3);
    disc(32.5, '#43d65c', 0.55);
  } else disc(30, '#000', 0.3, 2);
  disc(29, lit ? '#0f5a22' : DARK);

  ring(0, BURNT, 7, '#4a4e57', true);
  const { first, last } = goodStages({ stage: wish } as Parameters<typeof goodStages>[0]);
  ring(first, last + 1, lit ? 12 : 10, lit ? '#c9ffd2' : '#43d65c');

  if (variant === 'a') {
    // Der verkohlte Bereich: Absperrband in Rot und Schwarz, danach durchgehend rot.
    ring(BURNT, BURNT + 1, 12, DARK);
    if (look === 'burnt') ring(BURNT + 0.06, BURNT + 1, 10, css(RED));
    else {
      const stripes = 4;
      const [inner, outer] = [RADIUS - 5, RADIUS + 5];
      c.fillStyle = css(RED);
      for (let i = 0; i < stripes; i++) {
        const at = (part: number) => angleOn(variant, BURNT + 0.08 + ((i + part) / stripes) * 0.92);
        const corner = (radius: number, part: number) =>
          [Math.cos(at(part)) * radius, Math.sin(at(part)) * radius] as const;
        c.beginPath();
        c.moveTo(...corner(inner, 0));
        c.lineTo(...corner(outer, 0.1));
        c.lineTo(...corner(outer, 0.68));
        c.lineTo(...corner(inner, 0.58));
        c.fill();
      }
    }
  } else {
    // Am Ende des Rings wartet die Flamme. Ist er voll, ist die Pizza verkohlt.
    const end = ((FLAME_ANGLE - 90) * Math.PI) / 180;
    const [x, y] = [Math.cos(end) * (RADIUS + 2), Math.sin(end) * (RADIUS + 2)];
    c.fillStyle = look === 'burnt' ? css(RED) : DARK;
    c.strokeStyle = css(RED);
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 9.5, 0, 2 * Math.PI);
    c.fill();
    c.stroke();
    flame(c, x, y, look === 'burnt' ? '#fff' : css(RED));
  }
  scene.textures.addCanvas(name, canvas);
  return name;
}

/** Ersetzt den Tacho des Spiels. */
class TestDial {
  readonly root: GameObjects.Container;
  private readonly gauge: GameObjects.Image;
  private readonly arc: GameObjects.Graphics;
  private readonly needle: GameObjects.Image;
  private lit = false;

  constructor(
    private readonly scene: Scene,
    private readonly variant: Variant,
    private readonly pizza: BakingPizza,
    root: GameObjects.Container,
  ) {
    this.root = root;
    root.removeAll(true);
    this.gauge = scene.add.image(0, 0, this.texture()).setScale(1 / PIXELS);
    this.arc = scene.add.graphics();
    this.needle = addImage(scene, 'needle', 0, 0);
    root.add([this.gauge, this.arc, ...addNumber(scene, pizza.ticket, 0, 0, 34), this.needle]);
  }

  private texture(): string {
    const burnt = this.pizza.bakedMs >= BURNT * STAGE_MS;
    const look = burnt ? 'burnt' : this.lit ? 'lit' : 'plain';
    return paintGauge(this.scene, this.variant, this.pizza.ticket.customer.order.stage, look);
  }

  light(lit: boolean): void {
    this.lit = lit;
  }

  update(): void {
    const { variant, pizza, arc, needle } = this;
    this.gauge.setTexture(this.texture());
    const progress = Math.min(stagesOn(variant), pizza.bakedMs / STAGE_MS);
    const { first, last } = goodStages(pizza.ticket.customer.order);
    arc.clear();
    const parts = [
      [0, Math.min(progress, first), progress < first ? ORANGE : progress < last + 1 ? GREEN : RED],
      [last + 1, Math.min(progress, BURNT), RED],
    ] as const;
    for (const [from, to, color] of parts) {
      if (to <= from) continue;
      arc.lineStyle(7, color).beginPath();
      arc.arc(0, 0, RADIUS, angleOn(variant, from), angleOn(variant, to)).strokePath();
    }
    const angle = angleOn(variant, progress);
    needle.setPosition(Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS);
  }
}

const TOPPINGS: readonly (readonly Ingredient[])[] = [
  ['tomato', 'cheese', 'tomato'],
  ['cheese', 'mushroom', 'mushroom'],
  ['tomato', 'cheese', 'cheese'],
];
/** Ohne Wunsch ist wie an den Tagen 1.1 bis 1.3 alles von zart bis kross grün. */
const WISHES: readonly (WishStage | null)[] = ['classic', 'light', 'crisp', null];
const REFILL_MS = 900;

class OvenScene extends Scene {
  private round!: Round;
  private oven!: OvenView;
  private made = 0;
  private emptyMs = 0;

  constructor(private readonly variant: Variant) {
    super('ofen');
  }

  preload(): void {
    loadImages(this);
    loadFonts(this);
  }

  create(): void {
    useSharpCamera(this.cameras.main);
    this.round = new Round(Math.random);
    this.round.station = 'oven';
    this.oven = new OvenView(this, this.round, () => false);
    for (const seconds of [9, 3, 15]) this.insert(seconds);
    window.addEventListener('pointerdown', (event) => {
      if ((event.target as Element).closest('a')) return;
      this.oven.tapAt(toField(this.scale, event))?.();
      this.round.board.take();
    });
  }

  private insert(seconds = 0): void {
    const stage = WISHES[this.made % WISHES.length]!;
    const toppings = TOPPINGS[this.made % TOPPINGS.length]!;
    this.made++;
    const order = { items: [], stage, pieces: 4, garnishes: [] } as const;
    const ticket = this.round.rail.hang({ id: -this.made, look: 0, order, waitedMs: 0 });
    this.round.rail.remove(ticket);
    const pizza = this.round.oven.insert(toppings, ticket);
    if (pizza) pizza.bakedMs = seconds * 1000;
  }

  override update(_time: number, delta: number): void {
    const ms = Math.min(delta, 100);
    prepareGame(this, 6);
    painter.advance();
    const { oven } = this.round;
    oven.advance(ms);
    this.emptyMs = oven.full ? 0 : this.emptyMs + ms;
    if (this.emptyMs > REFILL_MS) {
      this.emptyMs = 0;
      this.insert();
    }
    this.oven.update();
    const { views } = this.oven as unknown as {
      views: Map<BakingPizza, { dial: { root: GameObjects.Container } }>;
    };
    for (const [pizza, view] of views) {
      if (view.dial instanceof TestDial) continue;
      const dial = new TestDial(this, this.variant, pizza, view.dial.root);
      view.dial = dial;
      dial.update();
    }
  }
}

export function start(variant: Variant): void {
  const game = new Game({
    type: AUTO,
    parent: 'game',
    backgroundColor: '#141519',
    banner: false,
    audio: { noAudio: true },
    fps: { smoothStep: false },
    render: { maxTextures: 1, antialiasGL: false },
    scale: {
      mode: Scale.FIT,
      autoCenter: Scale.CENTER_BOTH,
      width: Math.round(WIDTH * PIXELS),
      height: Math.round(HEIGHT * PIXELS),
    },
    scene: [new OvenScene(variant)],
  });
  Object.assign(window, { game });
}
