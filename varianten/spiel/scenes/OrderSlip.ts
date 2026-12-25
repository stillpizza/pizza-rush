import type { GameObjects, Scene } from 'phaser';
import type { Ingredient } from '../../../src/core/ingredients';
import { slipEntries, type Order, type SlipEntry } from '../../../src/core/order';
import { MAX_TOPPINGS } from '../../../src/core/round';
import { t } from '../../../src/texts';
import { createBadge, FONT, pic } from './look';
import { H, R, T, W } from '../theme';


const INK = T.text.slip;
const PAPER = { x: 195, y: 55, width: 378, height: 96 };
const TOP_Y = -26;
const ENTRY_Y = 18;
/** Platz für alle vier Zutaten nebeneinander. */
const ENTRY_WIDTH = 90;

/** Der Bestellzettel in der Kopfzeile. Er zählt mit, was schon auf der Pizza liegt. */
export class OrderSlip {
  /** Inhalt für Browser-Tests, etwa „tomato:1/2 cheese:0/1“. */
  key = '';
  private readonly root: GameObjects.Container;
  private order: Order | null = null;

  constructor(private readonly scene: Scene) {
    this.root = scene.add.container(PAPER.x, PAPER.y).setDepth(4);
  }

  show(order: Order, toppings: readonly Ingredient[]): void {
    const { scene, root } = this;
    const entries = slipEntries(order, toppings);
    this.key = entries.map(({ kind, have, want }) => `${kind}:${have}/${want}`).join(' ');

    root.removeAll(true);
    const badge = createBadge(scene, -168, TOP_Y, 13);
    badge.show(order.stage);
    root.add([
      pic(scene, 'slip', 0, 0),
      ...badge.parts,
      scene.add
        .text(-148, TOP_Y, t(`stage.${order.stage}`), { ...FONT, fontSize: '19px', color: INK })
        .setOrigin(0, 0.5),
      scene.add
        .text(180, TOP_Y, `${t('play.load')} ${toppings.length}/${MAX_TOPPINGS}`, {
          ...FONT,
          fontSize: '15px',
          color: toppings.length >= MAX_TOPPINGS - 1 ? T.text.alarm : T.text.load,
        })
        .setOrigin(1, 0.5),
    ]);
    entries.forEach((entry, i) => {
      root.add(this.createEntry(entry, (i - (entries.length - 1) / 2) * ENTRY_WIDTH));
    });

    // Der Zettel des nächsten Kunden rutscht von oben herein.
    if (this.order && this.order !== order) {
      scene.tweens.add({
        targets: root,
        y: { from: PAPER.y - 110, to: PAPER.y },
        duration: 250,
        ease: 'Quad.easeOut',
      });
    }
    this.order = order;
  }

  /** Offen ohne Hintergrund, erledigt grün mit Haken, Fehler rot mit Kreuz. */
  private createEntry({ kind, have, want }: SlipEntry, x: number): GameObjects.GameObject[] {
    const { add } = this.scene;
    const state = have > want ? 'mistake' : have === want ? 'done' : 'open';
    
    const mark = { mistake: ' ✕', done: ' ✓', open: '' }[state];
    return [
      pic(this.scene, `entry-${state}`, x, ENTRY_Y),
      pic(this.scene, kind, x - (state === 'open' ? 23 : 25), ENTRY_Y).setScale((state === 'open' ? 36 : 30) / 48 / R),
      add
        .text(x + 17, ENTRY_Y, `${have}/${want}${mark}`, {
          ...FONT,
          fontSize: state === 'open' ? '21px' : '17px',
          color: state === 'open' ? T.text.open : T.text.mark,
        })
        .setOrigin(0.5),
    ];
  }
}
