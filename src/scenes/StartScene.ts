import { Loader, Scene, Scenes, type GameObjects } from 'phaser';
import { audioOutput } from '../audioOutput';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import { soldIn } from '../core/day';
import { addImage, loadImages } from '../images';
import { bestGames, recentGames } from '../highscores';
import { music } from '../music';
import { loadNewVersion } from '../newVersion';
import { toField, useSharpCamera, WIDTH } from '../screen';
import { catchUp, progress, startNewGame } from '../story';
import { t } from '../texts';
import { HighscoreBoard } from './HighscoreBoard';
import { HighscoreSign } from './HighscoreSign';
import { addText, Button, loadFonts, NEON, TEXT, type ButtonLook } from './look';
import { Panel } from './Panel';
import { prepareGame } from './PizzaPicture';
import type { PlayData } from './PlayScene';
import { SettingsPanel } from './SettingsPanel';
import { START, StreetLife } from './StreetLife';
import type { SwitchTap } from './Taps';

/** Erlaubt der Browser den Ton doch sofort, soll der Hinweis zum Öffnen nicht erst aufblitzen. */
const OPEN_HINT_DELAY_MS = 300;

/** So lange darf dieser Bildschirm je Bild an den Bildern des Spiels malen. */
const PAINTING_MS = 10;

type Mode = 'continue' | 'new' | 'endless';
interface ModeButton {
  readonly mode: Mode;
  readonly look: ButtonLook;
  readonly x: number;
  readonly y: number;
  readonly width: number;
}
const MAIN = { x: WIDTH / 2, y: 553, width: 276 };
const BELOW = 611;
/** Nur was die meisten wollen, ist grün. */
const FIRST_TIME: readonly ModeButton[] = [
  { mode: 'new', look: 'green', ...MAIN },
  { mode: 'endless', look: 'light', ...MAIN, y: BELOW },
];
const WITH_PROGRESS: readonly ModeButton[] = [
  { mode: 'continue', look: 'green', ...MAIN },
  { mode: 'new', look: 'light', x: 119.5, y: BELOW, width: 122 },
  { mode: 'endless', look: 'light', x: 262.5, y: BELOW, width: 144 },
];
/** Die Rückfrage vor einem neuen Spiel. */
const QUESTION = { title: 220, text: 284, yes: 358, no: 428 };
/** Mitte des Schilds. */
const NAME_Y = 121;
/** Wie man öffnet, steht dort, wo danach die Knöpfe sind. */
const HINT_Y = 567;
/** Das Zahnrad. Selten gebraucht, deshalb klein und oben. */
const SETTINGS = { x: 360, y: 31, radius: 23 };

/** Das Ladebild steht in index.html. */
function showLoading(shown: boolean): void {
  document.getElementById('loading')?.classList.toggle('done', !shown);
}

/** Browser geben den Ton erst nach einer Berührung frei. Damit Musik zu hören ist, öffnet die erste nur. */
export class StartScene extends Scene {
  private hint!: GameObjects.Text;
  private street!: StreetLife;
  private opened = false;
  private modes: { mode: Mode; button: Button }[] = [];
  private question: Panel<() => void> | null = null;
  private settings: SettingsPanel | null = null;
  /** Nur da, wenn es einen Highscore gibt. */
  private sign: HighscoreSign | null = null;
  private board: HighscoreBoard | null = null;
  /** Vorher zählt kein Tipp, damit ein Doppeltipp nicht trifft, was danach unter dem Finger liegt. */
  private readyAt = 0;

  constructor() {
    super('start');
  }

  preload(): void {
    // Nach dem Beenden eines Spiels ist alles noch da.
    if (this.textures.exists('start-front')) return;
    loadImages(this, 'start');
    loadFonts(this);
  }

  create(): void {
    // Aus dem Spiel und von der Karte geht es auch hierher zurück. Ein Doppeltipp beginnt kein neues.
    this.readyAt = this.opened ? performance.now() + DOUBLE_TAP_MS : 0;
    this.opened = false;
    this.modes = [];
    this.question = null;
    this.settings = null;
    this.board = null;
    useSharpCamera(this.cameras.main);
    // Das Ladebild aus index.html blendet sich aus.
    showLoading(false);
    // Alles für Karte und Spiel kommt nebenher.
    if (!this.textures.exists('map')) {
      loadImages(this, 'rest');
      this.load.start();
    }
    this.street = new StreetLife(this, START, (child) => child);
    // Leuchtschrift: innen hell, der Rand in der Farbe der Röhre.
    addText(this, WIDTH / 2, NAME_Y, t('title'), 'name', TEXT.light)
      .setStroke(NEON, 9)
      .setPadding(12, 10);
    const [best] = bestGames();
    this.sign = best ? new HighscoreSign(this, soldIn(best)) : null;
    document.documentElement.dataset.sign = best ? String(soldIn(best)) : '';
    this.hint = addText(this, WIDTH / 2, HINT_Y, t('start.open'), 'heading', TEXT.dark).setAlpha(0);
    this.tweens.add({ targets: this.hint, alpha: 1, delay: OPEN_HINT_DELAY_MS, duration: 200 });
    addText(this, WIDTH / 2, 651, `${t('start.version')} ${__VERSION__}`, 'small', TEXT.dark);

    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener(
      'pointerdown',
      (event) => {
        if (event.timeStamp < this.readyAt) return;
        if (!this.opened) {
          this.readyAt = event.timeStamp + DOUBLE_TAP_MS;
          return this.open();
        }
        const point = toField(this.scale, event);
        if (this.question) return this.question.tapAt(point)?.();
        if (this.settings) return this.settings.press(event.pointerId, point);
        if (this.board) return this.board.tapAt(point)?.();
        if (this.sign?.contains(point)) return this.openBoard();
        if (Math.hypot(point.x - SETTINGS.x, point.y - SETTINGS.y) <= SETTINGS.radius)
          return this.openSettings();
        const hit = this.modes.find(({ button }) => button.contains(point.x, point.y));
        if (hit) this.choose(hit.mode, { point, time: event.timeStamp });
      },
      { signal },
    );
    // Am Fenster statt am Canvas: So folgt ein Regler dem Finger auch neben dem Spielfeld.
    const release = ({ pointerId }: PointerEvent) => this.settings?.release(pointerId);
    window.addEventListener(
      'pointermove',
      (event) => {
        // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
        if (event.buttons === 0) release(event);
        else this.settings?.move(event.pointerId, toField(this.scale, event));
      },
      { signal },
    );
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.repeat) return;
        if (this.question) {
          if (event.code === 'Escape') this.closeQuestion();
          return;
        }
        if (this.settings) {
          if (event.code === 'Escape') this.closeSettings();
          return;
        }
        if (this.board) {
          if (event.code === 'Escape') this.closeBoard();
          return;
        }
        if (event.code !== 'Space') return;
        if (this.opened) this.choose(progress.total > 0 ? 'continue' : 'new');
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

  override update(time: number, delta: number): void {
    void loadNewVersion(() => this.isIdle);
    this.street.update(delta);
    this.sign?.update(time);
    document.documentElement.dataset.glow = this.sign?.brightness.toFixed(2) ?? '';
    if (!this.opened && !audioOutput.blocked) this.open();
    // Gemalte Bilder braucht erst das Spiel, sie entstehen hier nebenher.
    if (!this.load.isLoading()) prepareGame(this, PAINTING_MS);
  }

  /** Nichts ist offen, und kein Spiel läuft. */
  private get isIdle(): boolean {
    return (
      this.readyAt < Infinity &&
      this.scene.isActive() &&
      !this.question &&
      !this.settings &&
      !this.board
    );
  }

  private choose(mode: Mode, tap?: SwitchTap): void {
    if (mode === 'endless')
      this.leave(() => this.scene.start('play', { day: null, tap } satisfies PlayData));
    else if (mode === 'continue') this.openMap();
    else this.chooseNew();
  }

  private chooseNew(): void {
    // Auch was inzwischen in einem anderen Tab geschafft ist, geht nicht ohne Rückfrage verloren.
    catchUp();
    if (progress.total > 0) this.ask();
    // Ohne Stern gibt es nichts zu vergessen. Im endlosen Spiel gelesene Hinweise bleiben gelesen.
    else this.openMap();
  }

  private startNew(): void {
    startNewGame();
    this.openMap();
  }

  private openMap(): void {
    this.leave(() => this.scene.start('map'));
  }

  /** Wer sehr schnell ist, wartet noch kurz auf die übrigen Bilder. */
  private leave(go: () => void): void {
    if (this.readyAt === Infinity) return;
    if (!this.load.isLoading()) return go();
    this.readyAt = Infinity;
    showLoading(true);
    this.load.once(Loader.Events.COMPLETE, () => {
      showLoading(false);
      go();
    });
  }

  /** Fragt nach, bevor der Fortschritt verloren geht. */
  private ask(): void {
    const question = new Panel<() => void>(this, t('pause.sure'), {
      first: QUESTION.title,
      last: QUESTION.no,
    });
    question.addText(QUESTION.text, t('start.new.text'), 'normal');
    question.addButton(QUESTION.yes, 'red', t('start.new.yes'), () => this.startNew());
    question.addButton(QUESTION.no, 'light', t('pause.no'), () => this.closeQuestion());
    this.question = question;
    this.report();
  }

  private closeQuestion(): void {
    this.question?.destroy();
    this.question = null;
    this.showModes();
  }

  private openSettings(): void {
    this.settings = new SettingsPanel(this, () => this.closeSettings());
    this.report();
  }

  private closeSettings(): void {
    this.settings?.destroy();
    this.settings = null;
    this.readyAt = performance.now() + DOUBLE_TAP_MS;
    this.report();
  }

  private openBoard(): void {
    const [best, ...others] = bestGames();
    if (!best) return;
    this.board = new HighscoreBoard(
      this,
      { best: [best, ...others], recent: recentGames() },
      {
        close: () => this.closeBoard(),
        turn: () => {
          this.readyAt = performance.now() + DOUBLE_TAP_MS;
          this.report();
        },
      },
    );
    this.report();
  }

  private closeBoard(): void {
    this.board?.destroy();
    this.board = null;
    this.readyAt = performance.now() + DOUBLE_TAP_MS;
    this.report();
  }

  private showModes(): void {
    for (const { button } of this.modes) button.root.destroy();
    this.modes = (progress.total > 0 ? WITH_PROGRESS : FIRST_TIME).map(
      ({ mode, look, x, y, width }) => {
        const button = new Button(this, x, y, width);
        button.show(look, t(`start.${mode}`));
        return { mode, button };
      },
    );
    this.report();
  }

  /** Für Browser-Tests: welche Knöpfe da sind und ob eine Tafel davor liegt. */
  private report(): void {
    const modes = this.modes.map(({ mode }) => mode).join(' ');
    const front = this.question ? 'question' : this.settings && 'settings';
    document.documentElement.dataset.modes = front ?? (this.board ? 'highscore' : modes);
    document.documentElement.dataset.board = this.board?.text ?? '';
  }

  private open(): void {
    this.opened = true;
    this.tweens.killTweensOf(this.hint);
    this.hint.setVisible(false);
    this.showModes();
    // Das Bild reicht für den Schatten zwei Punkte weiter nach unten.
    addImage(this, 'gear', SETTINGS.x, SETTINGS.y + 1);
    document.documentElement.dataset.scene = 'start';
  }
}
