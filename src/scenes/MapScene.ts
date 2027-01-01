import { Scene, Scenes, type GameObjects } from 'phaser';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { DAYS, MAX_STARS, type Day } from '../core/story';
import { addImage } from '../images';
import { music } from '../music';
import { loadNewVersion } from '../newVersion';
import { toField, useSharpCamera } from '../screen';
import { arriveAt, progress } from '../story';
import { t } from '../texts';
import { DayCard } from './DayCard';
import { addText, onLayer, pulseAt, TEXT, YELLOW } from './look';
import { Notice } from './Notice';
import { prepareGame } from './PizzaPicture';
import type { PlayData } from './PlayScene';
import { roadUpTo, STOPS } from './road';
import { Taps, type SwitchTap } from './Taps';

/** Anders als auf dem Startbildschirm bewegt sich hier etwas, deshalb wird je Bild weniger gemalt. */
const PAINTING_MS = 3;
const TOUCH_RADIUS = 44;
const BACK = { right: 70, bottom: 66 };
/** Die Fahrt dauert nie länger als 3 Sekunden, mit dem kurzen Halt am Ziel. */
const DRIVE = { baseMs: 500, msPerPoint: 5, maxMs: 2600, stopMs: 250 };
const LINE_WIDTH = 7;
/** Die Räder stehen auf der Straße, nicht auf ihrer Mitte. */
const WHEELS = 14;
const SMALL_STAR = { y: 34.5, gap: 19, size: 18 / 68 };

interface Drive {
  readonly day: Day;
  readonly tween: { stop: () => unknown };
}

/** Die Karte der Story: Hier wählt der Spieler einen Tag, und der Food Truck fährt hin. */
export class MapScene extends Scene {
  private truck!: GameObjects.Image;
  private line!: GameObjects.Graphics;
  private glow: GameObjects.Image | null = null;
  private notice!: Notice;
  private taps!: Taps;
  private card: DayCard | null = null;
  private drive: Drive | null = null;
  /** Bis dahin zählt kein Tipp: Ein Doppeltipp trifft nicht, was nach einem Wechsel dort liegt. */
  private readyAt = 0;

  constructor() {
    super('map');
  }

  create(): void {
    useSharpCamera(this.cameras.main);
    this.card = null;
    this.drive = null;
    this.glow = null;
    this.taps = new Taps();
    this.settle();
    addImage(this, 'map', 0, 0).setOrigin(0);
    this.line = this.add.graphics();
    addText(this, 58, 23, t('map.week'), 'small', TEXT.yellow, 0);
    addText(this, 58, 45, t('map.city'), 'heading', TEXT.light, 0);
    addImage(this, 'star', 312, 34, 28 / 68);
    const total = `${progress.total}/${DAYS.length * MAX_STARS}`;
    addText(this, 376, 35, total, 'strong', TEXT.light, 1);
    addText(this, 309, 96, t('map.nextWeek'), 'small', TEXT.light);
    addText(this, 309, 112, t('map.soon'), 'small', TEXT.soft);
    for (const day of DAYS) this.addDay(day);
    this.truck = addImage(this, 'truck', 0, 0).setOrigin(0.5, 0.963);
    this.placeTruck(STOPS[progress.current.id].length);
    this.notice = new Notice(this, onLayer(this.add.layer()));
    this.listen();
    music.start();
    Object.assign(document.documentElement.dataset, {
      scene: 'map',
      total,
      // Für Browser-Tests, etwa „1.1:3 1.2:next 1.3:closed“.
      days: DAYS.map((day) => `${day.id}:${this.stateOf(day)}`).join(' '),
    });
    this.report();
  }

  override update(time: number): void {
    void loadNewVersion(() => this.scene.isActive() && !this.card && !this.drive);
    this.glow?.setAlpha(0.15 + 0.85 * pulseAt(time));
    prepareGame(this, PAINTING_MS);
    this.report();
  }

  private stateOf(day: Day): string {
    if (day === progress.next) return 'next';
    return progress.isOpen(day) ? String(progress.starsOf(day)) : 'closed';
  }

  private addDay(day: Day): void {
    const { x, y } = STOPS[day.id];
    const stars = progress.starsOf(day);
    const next = day === progress.next;
    if (next) this.glow = addImage(this, 'day-glow', x, y);
    // Das Bild hat unten Platz für den Schatten.
    addImage(this, next ? 'day-next' : stars > 0 ? 'day-done' : 'day-off', x, y);
    const color = next ? TEXT.dark : stars > 0 ? TEXT.light : TEXT.soft;
    addText(this, x, y, day.id, 'heading', color);
    if (stars === 0) return;
    addImage(this, 'day-stars', x, y + SMALL_STAR.y);
    for (let star = 0; star < MAX_STARS; star++) {
      const left = x + (star - 1) * SMALL_STAR.gap;
      addImage(this, star < stars ? 'star' : 'star-off', left, y + SMALL_STAR.y, SMALL_STAR.size);
    }
  }

  /** Stellt den Food Truck so weit auf die Straße, auf dem Rückweg andersherum, und malt den Weg gelb. */
  private placeTruck(length: number, back = false): void {
    const path = roadUpTo(length);
    const { x, y } = path.at(-1)!;
    const from = path.at(-2)!;
    this.truck.setPosition(x, y + WHEELS);
    // Bergauf behält er die Richtung, aus der er kommt.
    if (x !== from.x) this.truck.setFlipX(x < from.x !== back);
    this.line.clear().fillStyle(YELLOW);
    path.slice(1).forEach((to, index) => {
      const start = path[index]!;
      this.line.fillRect(
        Math.min(start.x, to.x) - LINE_WIDTH / 2,
        Math.min(start.y, to.y) - LINE_WIDTH / 2,
        Math.abs(to.x - start.x) + LINE_WIDTH,
        Math.abs(to.y - start.y) + LINE_WIDTH,
      );
    });
  }

  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const release = (event: PointerEvent) =>
      this.taps.release(
        event.pointerId,
        event.type === 'pointerup' ? toField(this.scale, event) : null,
      );
    window.addEventListener('pointerdown', (event) => this.press(event), { signal });
    window.addEventListener(
      'pointermove',
      (event) => {
        // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
        if (event.buttons === 0) release(event);
        else this.taps.move(event.pointerId, toField(this.scale, event));
      },
      { signal },
    );
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private press(event: PointerEvent): void {
    if (event.timeStamp < this.readyAt) return;
    if (event.isPrimary) this.taps.releaseAll();
    const point = toField(this.scale, event);
    const tap = { point, time: event.timeStamp };
    if (this.drive) {
      this.arrive(this.drive.day, tap);
      return;
    }
    const act = this.card ? this.card.tapAt(point) : this.actAt(point);
    if (act) this.taps.press(event, point, () => act(tap));
  }

  private actAt({ x, y }: Point): (() => void) | null {
    if (x <= BACK.right && y <= BACK.bottom) return () => this.scene.start('start');
    const day = DAYS.find(({ id }) => {
      const stop = STOPS[id];
      return Math.hypot(x - stop.x, y - stop.y) <= TOUCH_RADIUS;
    });
    return day ? () => this.choose(day) : null;
  }

  private choose(day: Day): void {
    const before = progress.before(day);
    if (before && !progress.isOpen(day)) {
      const { x, y } = STOPS[day.id];
      this.notice.show(t('map.locked').replace('{day}', before.id), { x, y: y - 40 });
      return;
    }
    this.notice.hide();
    this.card = new DayCard(this, day, progress.starsOf(day), {
      back: () => this.closeCard(),
      go: (tap) => this.driveTo(day, tap),
    });
    this.settle();
  }

  private closeCard(): void {
    this.card?.destroy();
    this.card = null;
    this.settle();
  }

  private driveTo(day: Day, tap: SwitchTap): void {
    this.closeCard();
    const from = STOPS[progress.current.id].length;
    const to = STOPS[day.id].length;
    if (from === to) {
      this.arrive(day, tap);
      return;
    }
    const position = { length: from };
    const tween = this.tweens.add({
      targets: position,
      length: to,
      duration: Math.min(DRIVE.maxMs, DRIVE.baseMs + Math.abs(to - from) * DRIVE.msPerPoint),
      ease: 'Quad.easeInOut',
      completeDelay: DRIVE.stopMs,
      onUpdate: () => this.placeTruck(position.length, to < from),
      onComplete: () => this.arrive(day),
    });
    this.drive = { day, tween };
  }

  private arrive(day: Day, tap?: SwitchTap): void {
    this.drive?.tween.stop();
    arriveAt(day);
    this.scene.start('play', { day, tap } satisfies PlayData);
  }

  /** Nach jedem Wechsel liegt unter dem Finger etwas anderes. */
  private settle(): void {
    this.taps.releaseAll();
    this.readyAt = performance.now() + DOUBLE_TAP_MS;
  }

  /** Für Browser-Tests, siehe StartScene. */
  private report(): void {
    Object.assign(document.documentElement.dataset, {
      card: this.card?.text ?? '',
      truck: this.drive ? 'moving' : progress.current.id,
      note: this.notice.text,
    });
  }
}
