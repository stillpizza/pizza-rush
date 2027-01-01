import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { addText, onLayer, prefersStill, SIGN, TEXT } from './look';

const SIZE = { height: 34, corner: 17, margin: 16 };
/** Wie die Meldung für verpasste Kunden. Ist auch die zu sehen, rückt dieses Schild darunter. */
const Y = { counter: 123, elsewhere: 104, below: 36 };
const DEPTH = 8;
/** Lange genug zum Lesen, auch mitten im Belegen. */
const SHOWN_MS = 4000;

/** Kündigt im endlosen Spiel auf jeder Station an, welcher Ansturm gerade beginnt. */
export class RushSign {
  /** Was dort steht, für Browser-Tests. */
  text = '';
  private readonly root: GameObjects.Container;
  private readonly ground: GameObjects.Rectangle;
  private readonly label: GameObjects.Text;
  private known: Round['queue']['rush'] = null;
  private leftMs = 0;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.ground = scene.add.rectangle(0, 0, 0, SIZE.height, SIGN.ground);
    this.label = addText(scene, 0, 0, '', 'strong', TEXT.yellow);
    this.root = scene.add.container(WIDTH / 2, 0, [this.ground, this.label]).setVisible(false);
    onLayer(scene.add.layer().setDepth(DEPTH))(this.root);
  }

  /**
   * @param ms vergangene Spielzeit
   * @param below ob darüber schon eine andere Meldung steht
   */
  update(ms: number, below: boolean): void {
    const { queue, station, cutting } = this.round;
    this.leftMs = Math.max(0, this.leftMs - ms);
    if (queue.rush !== this.known) {
      this.known = queue.rush;
      if (queue.rush) this.announce(t(`rush.${queue.rush.kind}`));
    }
    if (this.leftMs === 0) this.text = '';
    this.root.setVisible(this.text !== '');
    const y = station === 'counter' && !cutting ? Y.counter : Y.elsewhere;
    this.root.setY(y + (below ? Y.below : 0));
  }

  private announce(text: string): void {
    this.text = text;
    this.leftMs = SHOWN_MS;
    this.label.setText(text);
    this.ground.setSize(this.label.width + 2 * SIZE.margin, SIZE.height).setRounded(SIZE.corner);
    if (prefersStill()) return;
    const { scene, root } = this;
    scene.tweens.killTweensOf(root);
    scene.tweens.add({
      targets: root,
      scale: { from: 1.35, to: 1 },
      duration: 260,
      ease: 'Quad.easeOut',
    });
  }
}
