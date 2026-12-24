import type { GameObjects, Scene } from 'phaser';
import { STAGE_MS, STAGES, stageOf, type BakingPizza } from '../core/oven';
import type { Round } from '../core/round';
import { STAGE_LOOK } from './look';
import { slotX } from './OvenView';

const Y = 131;
const WIDTH = 86;
const HEIGHT = 34;
const STEP = 15;
const LEFT = (-STAGES.length * STEP) / 2;

interface Bar {
  pizza: BakingPizza;
  root: GameObjects.Container;
  paper: GameObjects.Rectangle;
  frame: GameObjects.Rectangle;
  pointer: GameObjects.Triangle;
  lit: boolean | null;
}

/** Je Pizza im Ofen eine Leiste oben im Bild: Beim Wischen verdeckt die Hand oft den Ofen. */
export class BakeBars {
  private bars: Bar[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {}

  update(): void {
    const { pizzas } = this.round.oven;
    this.bars = this.bars.filter((bar) => {
      if (pizzas.includes(bar.pizza)) return true;
      bar.root.destroy();
      return false;
    });
    for (const pizza of pizzas) {
      let bar = this.bars.find((candidate) => candidate.pizza === pizza);
      if (!bar) {
        bar = this.create(pizza);
        this.bars.push(bar);
      }
      bar.pointer.x = LEFT + Math.min(STAGES.length, pizza.bakedMs / STAGE_MS) * STEP;
      const lit = stageOf(pizza) === pizza.order.stage;
      if (bar.lit === lit) continue;
      bar.lit = lit;
      bar.paper
        .setFillStyle(lit ? 0xffe14d : 0x4a3026)
        .setStrokeStyle(2, lit ? 0xffffff : 0xc29a80);
      bar.frame.setStrokeStyle(2, lit ? 0x5c150b : 0xffe9c7);
      bar.pointer.setFillStyle(lit ? 0xc1121f : 0xffffff);
    }
  }

  /** Für Browser-Tests, etwa „0:done:40“: Platz, Wunsch, Zeiger in Prozent, dahinter „!“ bei Treffer. */
  get key(): string {
    return this.bars
      .map(({ pizza, pointer, lit }) => {
        const share = (pointer.x - LEFT) / (STAGES.length * STEP);
        return `${pizza.slot}:${pizza.order.stage}:${(share * 100).toFixed()}${lit ? '!' : ''}`;
      })
      .sort()
      .join(' ');
  }

  private create(pizza: BakingPizza): Bar {
    const { add } = this.scene;
    const center = (stage: number) => LEFT + (stage + 0.5) * STEP;
    const wish = STAGES.indexOf(pizza.order.stage);
    const paper = add.rectangle(0, 0, WIDTH, HEIGHT);
    const frame = add.rectangle(center(wish), 4, STEP, 20, STAGE_LOOK[pizza.order.stage].badge);
    // Spitze nach unten, sie zeigt auf die Stufe.
    const pointer = add.triangle(LEFT, -11, 0, 0, 12, 0, 6, 10);
    const root = add
      .container(slotX(pizza.slot), Y, [
        paper,
        ...STAGES.map((stage, i) =>
          add.rectangle(center(i), 4, STEP - 1, 11, STAGE_LOOK[stage].badge),
        ),
        frame,
        pointer,
      ])
      .setDepth(6);
    return { pizza, root, paper, frame, pointer, lit: null };
  }
}
