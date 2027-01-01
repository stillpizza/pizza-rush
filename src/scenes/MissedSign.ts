import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { addText, onLayer, prefersStill, SIGN, TEXT } from './look';

const SIZE = { height: 30, corner: 15, margin: 14 };
/** Am Tresen unter der Markise, sonst gleich unter den Zetteln. */
const Y = { counter: 121, elsewhere: 102 };
/** Unter den Einzelheiten zu einer Bestellung, über allem an der Station. */
const DEPTH = 8;
/** So lange meldet es auf jeder Station, dass gerade jemand weitergegangen ist. */
const NEWS_MS = 2500;

/** Meldet verpasste Kunden. Am Tresen steht dort im endlosen Spiel, wie nah das Ende ist. */
export class MissedSign {
  /** Was dort steht, für Browser-Tests. */
  text = '';
  private readonly root: GameObjects.Container;
  private readonly ground: GameObjects.Rectangle;
  private readonly label: GameObjects.Text;
  private known = 0;
  private newsMs = 0;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.ground = scene.add.rectangle(0, 0, 0, SIZE.height, SIGN.ground);
    this.label = addText(scene, 0, 0, '', 'normal', TEXT.light);
    this.root = scene.add.container(WIDTH / 2, 0, [this.ground, this.label]).setVisible(false);
    onLayer(scene.add.layer().setDepth(DEPTH))(this.root);
  }

  /** @param ms vergangene Spielzeit */
  update(ms: number): void {
    const { queue, maxMissed, station, cutting } = this.round;
    this.newsMs = Math.max(0, this.newsMs - ms);
    if (queue.missed > this.known) this.announce(queue.missed);
    const news = this.newsMs > 0;
    const counter = station === 'counter' && !cutting;
    const endless = maxMissed < Infinity;
    const shown = news || (counter && endless && queue.missed > 0);
    this.show(
      !shown
        ? ''
        : endless
          ? t('counter.missed')
              .replace('{count}', String(queue.missed))
              .replace('{max}', String(maxMissed))
          : t('counter.missed.one'),
    );
    this.root.setY(counter ? Y.counter : Y.elsewhere);
    this.ground.setFillStyle(news ? SIGN.alarm : SIGN.ground);
  }

  private announce(missed: number): void {
    this.known = missed;
    this.newsMs = NEWS_MS;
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

  private show(text: string): void {
    if (text === this.text) return;
    this.text = text;
    this.root.setVisible(text !== '');
    this.label.setText(text);
    this.ground.setSize(this.label.width + 2 * SIZE.margin, SIZE.height).setRounded(SIZE.corner);
  }
}
