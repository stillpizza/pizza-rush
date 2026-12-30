import type { Scene } from 'phaser';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Hint } from '../core/hints';
import type { Garnish } from '../core/ingredients';
import type { Order } from '../core/order';
import type { ImageName } from '../images';
import { t } from '../texts';
import type { SwitchTap } from './FinishView';
import { Panel } from './Panel';

const DIM = 0.6;
const BUTTON_Y = 431;
const TEXT_Y = 353;
const TEXT_SIZE = 17;

type Act = (tap: SwitchTap | null) => void;

interface Content {
  readonly images: readonly { name: ImageName; scale: number; label?: string }[];
  readonly text: string;
}

const garnishImage = (kind: Garnish) => ({
  name: kind,
  // Blätter sind niedriger gezeichnet als Flaschen und Streuer.
  scale: kind === 'basil' || kind === 'rocket' || kind === 'parmesan' ? 1.2 : 0.62,
  label: t(`garnish.${kind}`),
});

function contentOf(hint: Hint, order: Order | null): Content {
  switch (hint) {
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
  }
}

/** Erklärt etwas beim ersten Mal. Ob das Spiel dabei stillsteht, regelt die Spielszene. */
export class HintCard {
  hint: Hint | null = null;
  private panel: Panel<Act> | null = null;
  private shownAt = -Infinity;

  constructor(
    private readonly scene: Scene,
    private readonly onRead: (hint: Hint, tap: SwitchTap | null) => void,
  ) {
    this.report('');
  }

  /** @param order Bestellung der Pizza, um die es geht */
  show(hint: Hint, order: Order | null): void {
    const { images, text } = contentOf(hint, order);
    this.hint = hint;
    this.shownAt = performance.now();
    this.panel = new Panel<Act>(this.scene, t(`hint.${hint}`), DIM);
    this.panel.addImages(images);
    this.panel.addText(TEXT_Y, text, TEXT_SIZE);
    this.panel.addButton(BUTTON_Y, 'green', t('hint.ok'), (tap) => this.close(tap));
    const names = images.flatMap(({ label }) => label ?? []).join(', ');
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
