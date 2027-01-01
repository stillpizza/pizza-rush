import type { Scene } from 'phaser';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Hint } from '../core/hints';
import { isSprig, type Garnish, type Ingredient } from '../core/ingredients';
import { slipEntries, type Order, type SlipEntry, type WishStage } from '../core/order';
import { stageOf, type BakingPizza } from '../core/oven';
import type { ImageName } from '../images';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { BurntPizza } from './BurntPizza';
import { Dial } from './Dial';
import { addText, TEXT } from './look';
import { Panel } from './Panel';
import { SliceDemo } from './SliceDemo';
import type { SwitchTap } from './Taps';

const TITLE_Y = 220;
const BUTTON_Y = 431;
const TEXT_Y = 353;
/** Der Tacho, darunter Stufe und Wunsch. Der Text rückt dafür etwas tiefer. */
const DIAL = { y: 268, label: 311, text: 359 };

type Act = (tap: SwitchTap | null) => void;

/** Worum es in einem Hinweis geht. */
export interface Subject {
  /** Bestellung der Pizza. */
  readonly order?: Order;
  /** Was auf der Pizza liegt, oder läge, wenn der Hinweis nicht käme. */
  readonly toppings?: readonly Ingredient[];
  /** Die Pizza im Ofen. */
  readonly pizza?: BakingPizza;
}

interface Content {
  readonly images: readonly { name: ImageName; scale: number; label?: string }[];
  /** Statt der Bilder die Bewegung zum Schneiden oder die verbrannte Pizza. */
  readonly special?: 'slicing' | 'burnt';
  /** Statt der Bilder der Tacho, mit diesem Text darunter. */
  readonly dial?: string;
  readonly text: string;
}

const garnishImage = (kind: Garnish) => ({
  name: kind,
  // Blätter sind niedriger gezeichnet als Flaschen und Streuer.
  scale: isSprig(kind) ? 1.2 : 0.62,
  label: t(`garnish.${kind}`),
});

/** Die Zutat, wie sie in der Schale liegt, und was mit ihrer Menge nicht stimmt. */
const entryImage = ({ kind, have, want }: SlipEntry) => ({
  name: `cut-${kind}` as const,
  scale: 1.5,
  label: t(
    want === 0 ? 'hint.surplus.wrong' : have > want ? 'hint.surplus.count' : 'hint.missing.count',
  )
    .replace('{have}', String(have))
    .replace('{want}', String(want)),
});

/** Etwa „zart statt klassisch“. */
function timingLabel(pizza: BakingPizza): string {
  const name = (stage: WishStage) => t(`stage.${stage}`).toLowerCase();
  return t('hint.timing')
    .replace('{stage}', name(stageOf(pizza) as WishStage))
    .replace('{wish}', name(pizza.ticket.customer.order.stage!));
}

function contentOf(hint: Hint, { order, toppings = [], pizza }: Subject): Content {
  switch (hint) {
    case 'surplus':
      return {
        images: slipEntries(order!, toppings)
          .filter(({ have, want }) => have > want)
          .map(entryImage),
        text: t('hint.surplus.text'),
      };
    case 'missing':
      return {
        images: slipEntries(order!, toppings)
          .filter(({ have, want }) => have < want)
          .map(entryImage),
        text: t('hint.missing.text'),
      };
    case 'slicing':
      return {
        images: [],
        special: 'slicing',
        text: t('hint.slicing.text'),
      };
    case 'mold':
      return { images: [{ name: 'mold', scale: 1 }], text: t('hint.mold.text') };
    case 'baking':
      return {
        images: (['light', 'classic', 'crisp'] as const).map((stage) => ({
          name: `wish-${stage}`,
          scale: 0.8,
          label: t(`stage.${stage}`),
        })),
        text: t('hint.baking.text'),
      };
    case 'cutting':
      return {
        images: [{ name: 'wheel', scale: 1 }],
        text: t('hint.cutting.text').replace('{pieces}', String(order!.pieces)),
      };
    case 'extras':
      return {
        images: order!.garnishes.map(garnishImage),
        text: t(order!.garnishes.length > 1 ? 'hint.extras.two' : 'hint.extras.one'),
      };
    case 'early':
    case 'late':
      return {
        images: [],
        dial: timingLabel(pizza!),
        text: t(`hint.${hint}.text`),
      };
    case 'hurried':
    case 'critic':
      return { images: [{ name: `guest-${hint}`, scale: 1 }], text: t(`hint.${hint}.text`) };
    case 'burnt':
      return { images: [], special: 'burnt', text: t('hint.burnt.text') };
  }
}

/** Erklärt etwas beim ersten Mal. Ob das Spiel dabei stillsteht, regelt die Spielszene. */
export class HintCard {
  hint: Hint | null = null;
  private panel: Panel<Act> | null = null;
  /** Was sich auch bei stehendem Spiel noch ändert. */
  private special: SliceDemo | BurntPizza | null = null;
  private shownAt = -Infinity;

  constructor(
    private readonly scene: Scene,
    private readonly onRead: (hint: Hint, tap: SwitchTap | null) => void,
  ) {
    this.report('');
  }

  show(hint: Hint, about: Subject): void {
    const { images, special, dial: label, text } = contentOf(hint, about);
    const { scene } = this;
    this.hint = hint;
    this.shownAt = performance.now();
    const panel = new Panel<Act>(scene, t(`hint.${hint}`), { first: TITLE_Y, last: BUTTON_Y });
    this.panel = panel;
    panel.addImages(images);
    if (special === 'slicing') this.special = new SliceDemo(scene, panel.own);
    if (special === 'burnt') this.special = new BurntPizza(scene, panel.own, about.pizza!);
    if (label) {
      const dial = new Dial(scene, about.pizza!);
      dial.update();
      panel.own(dial.root).setPosition(WIDTH / 2, DIAL.y);
      panel.own(addText(scene, WIDTH / 2, DIAL.label, label, 'normal', TEXT.dark));
    }
    panel.addText(label || special === 'burnt' ? DIAL.text : TEXT_Y, text, 'normal');
    panel.addButton(BUTTON_Y, 'green', t('hint.ok'), (tap) => this.close(tap));
    const names = label ?? images.flatMap(({ label }) => label ?? []).join(', ');
    this.report([t(`hint.${hint}`), names, text].filter(Boolean).join(' | '));
  }

  /** Was ein Tipp an dieser Stelle bewirkt. Wer gerade noch wischt oder tippt, soll nichts wegtippen. */
  tapAt(point: Point, time: number): Act | null {
    return this.isLocked(time) ? null : (this.panel?.tapAt(point) ?? null);
  }

  /** Die Leertaste. */
  confirm(time: number): void {
    if (!this.isLocked(time)) this.close(null);
  }

  private isLocked(time: number): boolean {
    return time - this.shownAt <= DOUBLE_TAP_MS;
  }

  private close(tap: SwitchTap | null): void {
    const { hint } = this;
    if (!hint) return;
    this.special?.destroy();
    this.special = null;
    this.panel?.destroy();
    this.panel = null;
    this.hint = null;
    this.report('');
    this.onRead(hint, tap);
  }

  /** Für Browser-Tests. Solange ein Hinweis zu sehen ist, schreibt die Spielszene ihren Zustand nicht. */
  private report(text: string): void {
    document.documentElement.dataset.help = text;
  }
}
