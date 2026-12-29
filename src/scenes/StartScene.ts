import { Scene, Scenes, type GameObjects } from 'phaser';
import { audioOutput } from '../audioOutput';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { addImage, loadImages, paintAhead } from '../images';
import { music } from '../music';
import { HEIGHT, toField, useSharpCamera, WIDTH } from '../screen';
import { t } from '../texts';
import { addText, Button, loadFonts, TEXT, TITLE_FONT } from './look';
import { DOUGH, painter, SAUCED } from './PizzaPicture';
import type { Mode, PlayData } from './PlayScene';
import { createSoundSwitches } from './soundSwitches';

/** Erlaubt der Browser den Ton doch sofort, soll der Hinweis zum Öffnen nicht erst aufblitzen. */
const OPEN_HINT_DELAY_MS = 300;

/** So lange darf dieser Bildschirm je Bild an den Bildern des Spiels malen. */
const PAINTING_MS = 10;

const MODES = [
  { mode: 'story', x: 104 },
  { mode: 'endless', x: 290 },
] as const satisfies readonly { mode: Mode; x: number }[];
const MODE_Y = 555;
/** Mit ihrem Rand so breit wie die Knöpfe darüber. */
const SWITCHES = { y: 613, width: 168, gap: 18, size: 18 };

/** Browser geben den Ton erst nach einer Berührung frei. Damit Musik zu hören ist, öffnet die erste nur. */
export class StartScene extends Scene {
  private hint!: GameObjects.Text;
  private opened = false;
  private modes: { mode: Mode; button: Button }[] = [];
  private switched: (point: Point) => boolean = () => false;

  constructor() {
    super('start');
  }

  preload(): void {
    // Nach dem Beenden eines Spiels ist alles noch da.
    if (this.textures.exists('start')) return;
    loadImages(this);
    loadFonts(this);
  }

  create(): void {
    // Aus dem Spiel geht es auch hierher zurück. Ein Doppeltipp auf „Beenden“ beginnt kein neues.
    const readyAt = this.opened ? performance.now() + DOUBLE_TAP_MS : 0;
    this.opened = false;
    this.modes = [];
    this.switched = () => false;
    useSharpCamera(this.cameras.main);
    addImage(this, 'start', WIDTH / 2, HEIGHT / 2);
    // Leuchtschrift: innen hell, der Rand in der Farbe der Röhre.
    addText(this, WIDTH / 2, 124, t('title'), 58, TEXT.light)
      .setFontFamily(TITLE_FONT.fontFamily)
      .setStroke('#ff2f7d', 9)
      .setPadding(12, 10);
    this.hint = addText(this, WIDTH / 2, 184, t('start.open'), 18, TEXT.yellow).setAlpha(0);
    this.tweens.add({ targets: this.hint, alpha: 1, delay: OPEN_HINT_DELAY_MS, duration: 200 });
    addText(this, WIDTH / 2, 651, `${t('start.version')} ${__VERSION__}`, 13, '#4a4d55');

    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener(
      'pointerdown',
      (event) => {
        if (event.timeStamp < readyAt) return;
        if (!this.opened) return this.open();
        const point = toField(this.scale, event);
        if (this.switched(point)) return;
        const hit = this.modes.find(({ button }) => button.contains(point.x, point.y));
        if (hit) this.play({ mode: hit.mode, tap: { point, time: event.timeStamp } });
      },
      { signal },
    );
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.code !== 'Space' || event.repeat) return;
        if (this.opened) this.play({ mode: 'story' });
        else this.open();
      },
      { signal },
    );
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());

    // Browser-Tests lesen hier ab, welche Szene läuft, weil der Canvas selbst keine Struktur hat.
    document.documentElement.dataset.scene = 'closed';
    document.documentElement.dataset.version = __VERSION__;

    // Der Kontext wartet noch, deshalb setzt die Musik mit der ersten Berührung ein.
    music.start();
    if (!audioOutput.blocked || !music.enabled) this.open();
  }

  override update(): void {
    if (!this.opened && !audioOutput.blocked) this.open();
    // Gemalte Bilder braucht erst das Spiel, sie entstehen hier nebenher.
    if (!paintAhead(this, PAINTING_MS)) return;
    // Was jede Pizza braucht, ist so schon gemalt, bevor es losgeht.
    for (const recipe of [DOUGH, SAUCED]) painter.want(recipe, 'now');
    painter.advance();
  }

  private play(data: PlayData): void {
    this.scene.start('play', data);
  }

  private open(): void {
    this.opened = true;
    this.tweens.killTweensOf(this.hint);
    this.hint.setVisible(false);
    this.modes = MODES.map(({ mode, x }) => {
      const button = new Button(this, x, MODE_Y, 176);
      button.show('green', t(`start.${mode}`));
      return { mode, button };
    });
    this.switched = createSoundSwitches(this, WIDTH / 2, SWITCHES.y, SWITCHES);
    document.documentElement.dataset.scene = 'start';
  }
}
