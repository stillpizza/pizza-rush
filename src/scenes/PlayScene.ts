import { Math as PhaserMath, Scene, Scenes, type GameObjects } from 'phaser';
import { COLUMNS, FALL_MS, MAX_TOPPINGS, Round, type Ingredient } from '../core/round';
import { t } from '../texts';

// Platzhalter, bis es eigene Bilder gibt.
const ICONS: Record<Ingredient, string> = {
  tomato: '🍅',
  mushroom: '🍄',
  cheese: '🧀',
  bacon: '🥓',
};
const FONT = { fontFamily: 'system-ui, sans-serif', fontStyle: 'bold', resolution: 3 };
const COLUMN_WIDTH = 120;
const FIRST_COLUMN_X = 75;
const HEADER_HEIGHT = 110;
const BASE_Y = 660;
/** Zutaten starten verdeckt hinter der Kopfzeile. */
const SPAWN_Y = HEADER_HEIGHT - 30;

const columnX = (position: number) => FIRST_COLUMN_X + position * COLUMN_WIDTH;

export class PlayScene extends Scene {
  private round!: Round;
  private pizza!: GameObjects.Container;
  private falling = new Map<number, GameObjects.Text>();
  private loadLabel!: GameObjects.Text;
  private message!: GameObjects.Text;
  private dragPointer: number | null = null;

  constructor() {
    super('play');
  }

  create(): void {
    const { width, height } = this.scale;
    this.round = new Round(Math.random);
    this.falling.clear();
    this.dragPointer = null;

    for (let column = 0; column < COLUMNS; column++) {
      this.add.rectangle(columnX(column), height / 2, COLUMN_WIDTH - 12, height, 0x8f2a1a);
    }
    this.add.rectangle(width / 2, HEADER_HEIGHT / 2, width, HEADER_HEIGHT, 0x5c150b).setDepth(3);
    this.loadLabel = this.add
      .text(width / 2, HEADER_HEIGHT / 2, '', { ...FONT, fontSize: '26px', color: '#ffe9c7' })
      .setOrigin(0.5)
      .setDepth(4);
    this.message = this.add
      .text(width / 2, 330, '', { ...FONT, fontSize: '40px', color: '#ffe9c7' })
      .setOrigin(0.5)
      .setDepth(4);
    this.pizza = this.createPizza();
    this.showLoad();
    this.listen();
    document.documentElement.dataset.scene = 'play';
  }

  override update(_time: number, delta: number): void {
    for (const event of this.round.advance(delta)) {
      if (event.type === 'landed') this.showLanded(event.kind);
      if (event.type === 'overloaded') this.dropPizza();
      if (event.type === 'newBase') this.showNewBase();
    }
    this.showFalling();

    const target = columnX(this.round.base);
    // Unter dem Finger ohne Verzögerung, beim Einrasten und bei Tasten kurz gleiten.
    this.pizza.x =
      this.dragPointer === null
        ? PhaserMath.Linear(this.pizza.x, target, 1 - Math.exp(-delta / 28))
        : target;
    // Für Browser-Tests, siehe StartScene.
    Object.assign(document.documentElement.dataset, {
      base: this.round.base.toFixed(2),
      toppings: this.round.toppings.length,
      overloaded: this.round.overloaded,
    });
  }

  /** Am Fenster statt am Canvas: So reißt das Ziehen neben dem Spielfeld nicht ab. */
  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const release = (event: PointerEvent) => {
      if (event.pointerId !== this.dragPointer) return;
      this.dragPointer = null;
      this.round.snap();
    };
    const follow = (event: PointerEvent) => {
      // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
      if (event.buttons === 0) return release(event);
      if (event.type === 'pointerdown' && event.isPrimary) this.dragPointer = event.pointerId;
      // Gilt auch für einen Finger, der seit dem Startbildschirm aufliegt.
      this.dragPointer ??= event.pointerId;
      if (event.pointerId !== this.dragPointer) return;
      this.round.moveTo((this.scale.transformX(event.pageX) - FIRST_COLUMN_X) / COLUMN_WIDTH);
    };
    window.addEventListener('pointerdown', follow, { signal });
    window.addEventListener('pointermove', follow, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.repeat) return;
        if (event.code === 'ArrowLeft') this.round.step(-1);
        if (event.code === 'ArrowRight') this.round.step(1);
      },
      { signal },
    );
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private createPizza(): GameObjects.Container {
    return this.add
      .container(columnX(this.round.base), BASE_Y, [
        this.add.ellipse(0, 0, 112, 46, 0xc98a45),
        this.add.ellipse(0, -4, 96, 34, 0xe8433a),
      ])
      .setDepth(2);
  }

  private showFalling(): void {
    const current = new Set(this.round.falling.map((item) => item.id));
    for (const [id, view] of this.falling) {
      if (current.has(id)) continue;
      view.destroy();
      this.falling.delete(id);
    }
    for (const item of this.round.falling) {
      let view = this.falling.get(item.id);
      if (!view) {
        view = this.add
          .text(columnX(item.column), 0, ICONS[item.kind], { fontSize: '44px', resolution: 3 })
          .setOrigin(0.5)
          .setDepth(1);
        this.falling.set(item.id, view);
      }
      view.y = PhaserMath.Linear(SPAWN_Y, BASE_Y, item.age / FALL_MS);
    }
  }

  private showLanded(kind: Ingredient): void {
    const count = this.round.toppings.length;
    const topping = this.add
      .text(PhaserMath.Between(-34, 34), -8 - count * 3, ICONS[kind], {
        fontSize: '26px',
        resolution: 3,
      })
      .setOrigin(0.5);
    this.pizza.add(topping);
    this.tweens.add({ targets: this.pizza, scaleY: { from: 0.86, to: 1 }, duration: 120 });
    this.showLoad();
  }

  private dropPizza(): void {
    const lost = this.pizza;
    this.tweens.killTweensOf(lost);
    this.tweens.add({
      targets: lost,
      angle: 35,
      y: this.scale.height + 80,
      duration: 700,
      ease: 'Quad.easeIn',
      onComplete: () => lost.destroy(),
    });
    this.pizza = this.createPizza().setVisible(false);
    this.message.setText(t('play.overloaded'));
  }

  private showNewBase(): void {
    this.pizza.setVisible(true);
    this.message.setText('');
    this.showLoad();
  }

  private showLoad(): void {
    const count = this.round.toppings.length;
    this.loadLabel
      .setText(`${t('play.load')} ${count}/${MAX_TOPPINGS}`)
      .setColor(count >= MAX_TOPPINGS - 1 ? '#ff8f7a' : '#ffe9c7');
  }
}
