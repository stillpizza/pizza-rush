// Wegwerf-Code für die Frage „Wie steuerst du den Pizzaboden?“. Wird nie übernommen.
import { AUTO, Game, Math as M, Scale, Scene, type GameObjects } from 'phaser';

const W = 390;
const H = 844;
const COLS = [75, 195, 315];
const BASE_Y = 660;
const FALL_MS = 2600;
const SPAWN_MS = 620;
const LIMIT = 8;
const KINDS = ['🍅', '🍄', '🧀', '🥓'];

export interface Pizza {
  x: number;
  /** Zielposition: gleitet schnell dorthin */
  goTo(x: number, instant?: boolean): void;
  step(direction: -1 | 1): void;
  nearest(x: number): number;
}
export type Control = (scene: Scene, pizza: Pizza) => void;

interface Falling { kind: string; col: number; age: number; view: GameObjects.Text }

export function start(hint: string, control: Control): void {
  class Play extends Scene implements Pizza {
    x = COLS[1]!;
    target = COLS[1]!;
    base!: GameObjects.Container;
    items: Falling[] = [];
    onPizza: string[] = [];
    order: Record<string, number> = {};
    money = 20;
    nextSpawn = 400;
    paused = 0;
    orderText!: GameObjects.Text;
    moneyText!: GameObjects.Text;
    loadText!: GameObjects.Text;
    message!: GameObjects.Text;

    goTo(x: number, instant = false) {
      this.target = M.Clamp(x, COLS[0]!, COLS[2]!);
      if (instant) this.x = this.target;
    }
    nearest(x: number) {
      return COLS.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    }
    step(direction: -1 | 1) {
      const i = COLS.indexOf(this.nearest(this.target)) + direction;
      this.goTo(COLS[M.Clamp(i, 0, 2)]!);
    }

    text(x: number, y: number, size: number, color = '#ffe9c7') {
      return this.add.text(x, y, '', { fontFamily: 'system-ui, sans-serif', fontSize: `${size}px`, fontStyle: 'bold', color, align: 'center', resolution: 3 }).setOrigin(0.5);
    }

    create() {
      COLS.forEach((x) => this.add.rectangle(x, H / 2 + 60, 108, H, 0x8f2a1a));
      this.add.rectangle(W / 2, 70, W, 140, 0x5c150b).setDepth(5);
      this.orderText = this.text(W / 2, 62, 26).setDepth(6);
      this.moneyText = this.text(W - 60, 116, 18, '#ffcf8a').setDepth(6);
      this.loadText = this.text(W / 2 - 60, 116, 18, '#ffcf8a').setDepth(6);
      this.message = this.text(W / 2, 330, 34).setDepth(7);
      this.text(W / 2, H - 60, 18, '#ffcf8a').setText(hint);
      this.base = this.add.container(this.x, BASE_Y).setDepth(4);
      this.newPizza();
      const keys = this.input.keyboard!;
      keys.on('keydown-LEFT', () => this.step(-1));
      keys.on('keydown-RIGHT', () => this.step(1));
      control(this, this);
      Object.assign(window, { __spiel: this });
    }

    newPizza() {
      const kinds = M.RND.shuffle([...KINDS]);
      this.order = { [kinds[0]!]: 2, [kinds[1]!]: 2 };
      this.onPizza = [];
      this.base.removeAll(true).setAlpha(1);
      this.base.setAngle(0).setY(BASE_Y);
      this.base.add([this.add.ellipse(0, 0, 112, 46, 0xc98a45), this.add.ellipse(0, -4, 96, 34, 0xe8433a)]);
      this.show();
    }

    count(kind: string) {
      return this.onPizza.filter((k) => k === kind).length;
    }

    show() {
      this.orderText.setText(Object.entries(this.order).map(([k, n]) => `${k} ${this.count(k)}/${n}`).join('    '));
      this.moneyText.setText(`${this.money.toFixed(2).replace('.', ',')} €`);
      this.loadText.setText(`Beladen: ${this.onPizza.length} von ${LIMIT}`);
      this.loadText.setColor(this.onPizza.length >= LIMIT - 2 ? '#ff8f7a' : '#ffcf8a');
    }

    land(kind: string) {
      const n = this.onPizza.push(kind);
      const spot = this.add.text(M.Between(-34, 34), -8 - n * 3, kind, { fontSize: '26px', resolution: 3 }).setOrigin(0.5);
      this.base.add(spot);
      this.tweens.add({ targets: this.base, scaleY: { from: 0.86, to: 1 }, duration: 120 });
      if (n > LIMIT) {
        const cost = 2 + n * 0.5;
        this.money -= cost;
        this.end(`Überladen!\n−${cost.toFixed(2).replace('.', ',')} €`);
        this.tweens.add({ targets: this.base, angle: 35, y: BASE_Y + 220, alpha: 0, duration: 700 });
      } else if (Object.entries(this.order).every(([k, need]) => this.count(k) >= need)) {
        const extra = n - 4;
        const pay = Math.max(2, 10 - extra * 2);
        this.money += pay;
        this.end(`${extra ? `Fertig, ${extra} zu viel` : 'Perfekt!'}\n+${pay},00 €`);
        this.tweens.add({ targets: this.base, y: BASE_Y - 60, alpha: 0, duration: 700 });
      }
      this.show();
    }

    end(message: string) {
      this.message.setText(message);
      this.paused = 1500;
      this.items.forEach((item) => item.view.destroy());
      this.items = [];
    }

    update(_: number, rawDelta: number) {
      const delta = Math.min(rawDelta, 50);
      this.x += (this.target - this.x) * (1 - Math.exp(-delta / 28));
      this.base.x = this.x;
      if (this.paused > 0) {
        this.paused -= delta;
        if (this.paused <= 0) {
          this.message.setText('');
          this.newPizza();
        }
        return;
      }
      this.nextSpawn -= delta;
      if (this.nextSpawn <= 0) {
        this.nextSpawn += SPAWN_MS;
        const wanted = Object.keys(this.order);
        const kind = M.RND.pick(Math.random() < 0.55 ? wanted : KINDS);
        const col = M.Between(0, 2);
        const view = this.add.text(COLS[col]!, 0, kind, { fontSize: '44px', resolution: 3 }).setOrigin(0.5).setDepth(3);
        this.items.push({ kind, col, age: 0, view });
      }
      for (const item of [...this.items]) {
        const before = item.age;
        item.age += delta;
        item.view.y = 110 + (item.age / FALL_MS) * (BASE_Y - 130);
        if (before < FALL_MS && item.age >= FALL_MS && Math.abs(this.x - COLS[item.col]!) < 48) {
          item.view.destroy();
          this.items.splice(this.items.indexOf(item), 1);
          this.land(item.kind);
          if (this.paused > 0) return;
        } else if (item.view.y > H + 40) {
          item.view.destroy();
          this.items.splice(this.items.indexOf(item), 1);
        }
      }
    }
  }

  new Game({
    type: AUTO, parent: 'game', backgroundColor: '#7a1f12', banner: false,
    scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: W, height: H }, scene: [Play],
  });
}
