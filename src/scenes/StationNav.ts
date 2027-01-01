import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { Signal } from '../core/oven';
import type { Round } from '../core/round';
import { STATIONS, type Station } from '../core/stations';
import { addImage, type ImageName } from '../images';
import { HEIGHT, PIXELS, WIDTH } from '../screen';
import { t } from '../texts';
import { addText, flash, onLayer, TEXT } from './look';

export const NAV_TOP = 549;
/** Der karierte Rand gehört noch keinem Knopf, damit ein tiefer Tipp darüber nichts umschaltet. */
const TOUCH_TOP = 557;
const FIRST_X = 51;
const STEP = 97;

/** Größe der Zahlen an den Knöpfen. */
const BADGE = 0.86;

const ICONS: Record<Station, { name: ImageName; size: number; x: number }> = {
  counter: { name: 'icon-counter', size: 0.9, x: -17 },
  prep: { name: 'icon-prep', size: 0.95, x: -10 },
  oven: { name: 'icon-oven', size: 0.9, x: -10 },
  finish: { name: 'icon-finish', size: 0.8, x: -10 },
};

/** Alles, was an den Knöpfen unten steht. Null heißt: nichts zu tun. */
interface Counts {
  orders: number;
  pickups: number;
  prep: number;
  oven: number;
  finish: number;
  /** Die Schlange ist voll, der Nächste geht weiter. */
  full: boolean;
  /** Was der Ofen gerade meldet. */
  signal: Signal | null;
}

export const navX = (station: Station) => FIRST_X + STATIONS.indexOf(station) * STEP;

interface Badge {
  paper: GameObjects.Image;
  label: GameObjects.Text;
}

/** Die vier Stationsknöpfe unten. Sie zeigen, wo etwas wartet. Beim Schneiden sind sie weg. */
export class StationNav {
  /** Inhalt für Browser-Tests, etwa „orders:3 prep:1“. */
  badges = '';
  private shown = '';
  private readonly layer: GameObjects.Layer;
  private readonly buttons: Record<
    Station,
    { paper: GameObjects.Image; icon: GameObjects.Image; label: GameObjects.Text }
  >;
  private readonly orders: Badge;
  private readonly pickups: Badge;
  private readonly prep: Badge;
  private readonly oven: Badge;
  private readonly finish: Badge;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer().setDepth(10);
    const own = onLayer(this.layer);
    own(addImage(scene, 'nav', WIDTH / 2, (NAV_TOP + HEIGHT) / 2));
    const button = (station: Station) => ({
      paper: own(addImage(scene, 'station-off', navX(station), 0)),
      icon: own(addImage(scene, ICONS[station].name, navX(station) + ICONS[station].x, 0)),
      label: own(addText(scene, navX(station), 0, t(`station.${station}`), 'normal', TEXT.dark)),
    });
    this.buttons = {
      counter: button('counter'),
      prep: button('prep'),
      oven: button('oven'),
      finish: button('finish'),
    };
    const badge = (name: ImageName, station: Station, x: number): Badge => ({
      paper: own(addImage(scene, name, navX(station) + x, 0, BADGE)),
      label: own(addText(scene, navX(station) + 34, 0, '', 'small', TEXT.light)),
    });
    this.orders = badge('badge-orders', 'counter', 26);
    this.pickups = badge('badge-pickups', 'counter', 26);
    this.prep = badge('badge', 'prep', 34);
    this.oven = badge('badge', 'oven', 34);
    this.finish = badge('badge', 'finish', 34);
  }

  stationAt({ x, y }: Point): Station | null {
    if (this.round.cutting) return null;
    // Am Desktop gehören die Ränder neben dem Spielfeld zu keinem Knopf.
    if (y < TOUCH_TOP || x < 0 || x > WIDTH) return null;
    const index = Math.round((x - FIRST_X) / STEP);
    return STATIONS[Math.min(STATIONS.length - 1, Math.max(0, index))]!;
  }

  update(): void {
    const { round } = this;
    this.layer.setVisible(!round.cutting);
    const { pizzas, signal } = round.oven;
    const alarm = signal === 'late' && round.station !== 'oven';
    if (alarm) flash(this.buttons.oven.paper, this.scene.time.now);
    const counts: Counts = {
      orders: round.queue.waiting.length,
      pickups: round.ready.length,
      prep: round.open.length,
      oven: pizzas.length,
      finish: round.board.pizzas.length,
      full: round.queue.full,
      signal,
    };
    const badges = Object.entries(counts)
      .filter(([, count]) => count)
      .map(([name, count]) =>
        name === 'signal' ? count : name === 'full' ? name : `${name}:${count}`,
      )
      .join(' ');
    const shown = `${round.station} ${badges}`;
    if (shown === this.shown) return;
    this.shown = shown;
    this.badges = badges;
    for (const station of STATIONS) this.place(station, station === round.station);

    const { counter, prep, oven, finish } = this.buttons;
    if (alarm) oven.paper.setTexture('station-late');
    else oven.paper.clearTint();
    oven.label.setColor(alarm ? TEXT.light : TEXT.dark);
    const write = ({ paper, label }: Badge, count: number, y: number) => {
      paper.setVisible(count > 0).setY(y + 1);
      label
        .setVisible(count > 0)
        .setY(y - 0.5)
        .setText(String(count));
    };
    const top = (view: typeof counter) => view.paper.y - view.paper.displayHeight / 2 + 4;
    this.orders.paper.setTexture(
      (counts.full ? 'badge-orders-full' : 'badge-orders') satisfies ImageName,
    );
    write(this.orders, counts.orders, top(counter) + 13);
    write(this.pickups, counts.pickups, top(counter) + (counts.orders ? 38 : 13));
    write(this.prep, counts.prep, top(prep) + 13);
    write(this.oven, counts.oven, top(oven) + 13);
    write(this.finish, counts.finish, top(finish) + 13);
    // Auf dem roten Schild steht schon ein Ausrufezeichen.
    if (signal === 'late') this.oven.label.setVisible(false);
    this.oven.paper.setTexture((signal ? `badge-${signal}` : 'badge') satisfies ImageName);
  }

  /** Der Knopf der gewählten Station ist höher und gelb. */
  private place(station: Station, active: boolean): void {
    const { paper, icon, label } = this.buttons[station];
    const [top, height] = active ? [561, 90] : [567, 80];
    paper.setTexture(`station-${active ? 'on' : 'off'}`).setY(top - 4 + (height + 10) / 2);
    icon.setY(top + height * 0.38).setScale((ICONS[station].size * (active ? 1 : 0.9)) / PIXELS);
    label.setY(top + height - 15);
  }
}
