import type { GameObjects, Scene } from 'phaser';
import type { Review, WishStage } from '../../../src/core/order';
import type { Served } from '../../../src/core/round';
import { euro, t } from '../../../src/texts';
import { FONT, pic } from './look';
import { H, R, T, W } from '../theme';


const RIGHT = 378;
/** Darüber stehen das Konto und seine letzte Änderung. */
const TOP = 176;
const SHOW_MS = 2000;
const GOOD = T.text.good;
const BAD = T.text.bad;
const TITLE_HEIGHT = 30;
const LINE_HEIGHT = 23;

/** Bewertung für Browser-Tests, etwa „missing:tomato:1 stage“. */
export function reviewKey({ mistakes, stageHit, perfect }: Review): string {
  if (perfect) return 'perfect';
  const parts = mistakes.map(({ type, kind, count }) => `${type}:${kind}:${count}`);
  return [...parts, ...(stageHit ? [] : ['stage'])].join(' ');
}

/** Zeigt rechts unter dem Konto, was an der Pizza gestimmt hat. Zutaten fliegen dahinter weiter. */
export function showResult(
  scene: Scene,
  { sold, stage, review, price, tip }: Served,
  wish: WishStage,
  onDone: () => void,
): GameObjects.Container {
  const root = scene.add.container(RIGHT, TOP).setDepth(7);
  let y = 0;
  const line = (text: string, color: string, height: number, icon?: string) => {
    const parts: GameObjects.GameObject[] = [
      scene.add
        .text(icon ? -28 : 0, y + height / 2, text, {
          ...FONT,
          fontSize: `${height - 4}px`,
          color,
          stroke: T.text.stroke,
          strokeThickness: 6,
        })
        .setOrigin(1, 0.5),
    ];
    if (icon) {
      parts.push(
        pic(scene, icon, -12, y + height / 2).setScale(0.5 / R),
      );
    }
    root.add(parts);
    y += height;
  };

  line(t(sold ? 'play.sold' : 'play.failed'), sold ? GOOD : BAD, TITLE_HEIGHT);
  if (review.perfect) line(t('result.perfect'), T.text.star, TITLE_HEIGHT);
  line(t(`stage.${stage}`), review.stageHit ? GOOD : BAD, LINE_HEIGHT);
  if (!review.stageHit) line(`${t('play.wish')}: ${t(`stage.${wish}`)}`, BAD, LINE_HEIGHT);
  for (const { type, kind, count } of review.mistakes) {
    line(`${t(`result.${type}`)} ${count}`, BAD, LINE_HEIGHT, kind);
  }
  if (sold) line(`${t('result.price')} ${euro(price)}`, GOOD, LINE_HEIGHT);
  if (tip) line(`${t('result.tip')} ${euro(tip)}`, T.text.star, LINE_HEIGHT);

  scene.tweens.add({
    targets: root,
    alpha: 0,
    delay: SHOW_MS,
    duration: 300,
    onStart: onDone,
    onComplete: () => root.destroy(),
  });
  return root;
}
