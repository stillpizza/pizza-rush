// Wegwerf-Code für /varianten: Zusammenfassung und Highscore im endlosen Spiel.
import { AUTO, Game, Scale, Scene, type GameObjects } from 'phaser';
import { addImage, loadImages } from '../src/images';
import { addText, Button, FIELD, LINE, loadFonts, NEON, TEXT, type ButtonLook, type TextSize } from '../src/scenes/look';
import { addField, addPaper, FULL_WIDTH, HALF } from '../src/scenes/Panel';
import { START, StreetLife } from '../src/scenes/StreetLife';
import { HEIGHT, PIXELS, toField, useSharpCamera, WIDTH } from '../src/screen';
import { dollars } from '../src/texts';

type Variant = 'a' | 'b' | 'c' | 'd';
/** Die Mischung: eine Ansicht nach der anderen. */
const VIEWS: readonly [name: string, show: (demo: { show(what: Case | 'start'): void; story(stars: number): void; neon: number }) => void][] = [
  ['Endlos: neuer Rekord', (d) => d.show('record')],
  ['Endlos: kein Rekord', (d) => d.show('normal')],
  ['Story: 3 Sterne', (d) => d.story(3)],
  ['Story: 2 Sterne', (d) => d.story(2)],
  ['Story: nicht geschafft', (d) => d.story(0)],
  ['Start: Neon pulsiert', (d) => { d.neon = 0; d.show('start'); }],
  ['Start: Neon wechselt', (d) => { d.neon = 1; d.show('start'); }],
];
type Case = 'record' | 'normal' | 'first';
interface Result {
  perfect: number; flawed: number; missed: number; burnt: number;
  income: number; tips: number; spent: number; minutes: number; date: string;
}
const orders = (r: Result) => r.perfect + r.flawed;
const profit = (r: Result) => r.income - r.spent;
const reason = (r: Result) => (r.missed >= 10 ? '10 Kunden verpasst' : 'Pleite');
const R = (perfect: number, flawed: number, missed: number, burnt: number, income: number, tips: number, spent: number, minutes: number, date: string): Result =>
  ({ perfect, flawed, missed, burnt, income, tips, spent, minutes, date });

const OLD = [
  R(33, 8, 10, 2, 352, 84, 232, 15, '30. Dez.'),
  R(28, 8, 10, 3, 301, 70, 209, 14, '31. Dez.'),
  R(25, 6, 10, 1, 264, 61, 170, 13, '29. Dez.'),
  R(18, 6, 10, 4, 188, 42, 151, 11, '30. Dez.'),
  R(13, 6, 10, 2, 140, 31, 118, 10, '28. Dez.'),
];
const NOW: Record<Case, Result> = {
  record: R(38, 9, 10, 2, 409, 97, 266, 16, 'heute'),
  normal: R(5, 6, 3, 5, 62, 9, 81, 7, 'heute'),
  first: R(9, 4, 10, 2, 96, 20, 83, 9, 'heute'),
};
const ranking = (c: Case) =>
  (c === 'first' ? [NOW.first] : [...OLD, NOW[c]]).sort((x, y) => orders(y) - orders(x)).slice(0, 5);
const LEFT = 62;
const RIGHT = 331;
const C = WIDTH / 2;
const PAPER = 0xfffdf6;

export function run(variant: Variant): void {
  class Demo extends Scene {
    street!: StreetLife;
    root!: GameObjects.Container;
    taps: { x: number; y: number; w: number; h: number; act: () => void }[] = [];
    readyAt = 0;
    case: Case = 'record';
    neon = 0;
    view = 0;
    lights: GameObjects.Graphics[] = [];

    constructor() { super('demo'); }
    preload() { loadImages(this); loadFonts(this); }
    create() {
      useSharpCamera(this.cameras.main);
      this.street = new StreetLife(this, START, (child) => child);
      addText(this, C, 121, 'Pizza Rush', 'name', TEXT.light).setStroke(NEON, 9).setPadding(12, 10);
      this.root = this.add.container(0, 0).setDepth(60);
      window.addEventListener('pointerdown', (event) => {
        if ((event.target as Element).tagName !== 'CANVAS' || event.timeStamp < this.readyAt) return;
        const { x, y } = toField(this.scale, event);
        const hit = [...this.taps].reverse().find((t) => Math.abs(x - t.x) <= t.w / 2 && Math.abs(y - t.y) <= t.h / 2);
        if (!hit) return;
        this.readyAt = event.timeStamp + 250;
        hit.act();
      });
      for (const chip of document.querySelectorAll<HTMLElement>('[data-show]'))
        chip.addEventListener('click', () => this.show(chip.dataset.show as Case | 'start'));
      if (variant === 'd') {
        for (const step of document.querySelectorAll<HTMLElement>('[data-step]'))
          step.addEventListener('click', () => this.step(Number(step.dataset.step)));
        this.step(0);
      } else this.show('record');
    }
    step(by: number) {
      this.view = (this.view + by + VIEWS.length) % VIEWS.length;
      const [name, show] = VIEWS[this.view]!;
      document.querySelector('#view')!.textContent = name;
      show(this);
    }
    override update(time: number, delta: number) {
      this.street.update(delta);
      const [pink, yellow] = this.lights;
      if (!pink || !yellow) return;
      // Ruhig genug: höchstens einmal je Sekunde hell und dunkel.
      if (this.neon === 0) {
        const light = 0.25 + 0.75 * Math.min(1, Math.max(0, 0.5 + 0.9 * Math.sin((time / 1400) * 2 * Math.PI)));
        pink.setAlpha(light);
        yellow.setAlpha(0);
      } else {
        const first = time % 1400 < 700;
        pink.setAlpha(first ? 1 : 0.18);
        yellow.setAlpha(first ? 0.18 : 1);
      }
    }

    show(what: Case | 'start') {
      if (what !== 'start') this.case = what;
      for (const chip of document.querySelectorAll<HTMLElement>('[data-show]'))
        chip.classList.toggle('on', chip.dataset.show === what);
      this.clear();
      if (what === 'start') this.start();
      else ({ a: () => this.endA(), b: () => this.endB(), c: () => this.endC(), d: () => this.endB() })[variant]();
      document.documentElement.dataset.ready = what;
    }
    clear() {
      this.tweens.killTweensOf(this.root);
      this.root.removeAll(true).setY(0);
      this.taps = [];
      this.lights = [];
    }
    own = <T extends GameObjects.GameObject>(child: T): T => { this.root.add(child); return child; };
    text(x: number, y: number, s: string, size: TextSize, color = TEXT.dark, origin = 0.5) {
      return this.own(addText(this, x, y, s, size, color, origin));
    }
    pair(y: number, name: string, value: string, strong = true, left = LEFT, right = RIGHT) {
      const size = strong ? 'strong' : 'normal';
      const color = strong ? TEXT.dark : TEXT.muted;
      this.text(left + (strong ? 0 : 16), y, name, size, color, 0);
      this.text(right, y, value, size, color, 1);
    }
    button(look: ButtonLook, s: string, x: number, y: number, w: number, act: () => void) {
      const button = new Button(this, x, y, w);
      button.show(look, s);
      this.own(button.root);
      this.taps.push({ x, y, w, h: 50, act });
    }
    rule(y: number, w = RIGHT - LEFT) { this.own(this.add.rectangle(C, y, w, 1.5, LINE)); }
    dim(alpha = 0.72) { this.own(this.add.rectangle(C, HEIGHT / 2, WIDTH, HEIGHT, 0, alpha)); }
    again = () => this.show(this.case === 'record' ? 'normal' : 'record');
    home = () => this.show('start');
    profitField(y: number, r: Result) {
      const p = profit(r);
      addField(this, this.own, p < 0 ? 'bad' : 'good', y, 40);
      this.text(LEFT, y, 'Gewinn', 'heading', TEXT.dark, 0);
      this.text(RIGHT, y, dollars(p), 'heading', p < 0 ? TEXT.bad : TEXT.good, 1);
    }
    /** Wie das Ergebnis zum Highscore steht. */
    verdict(): { title: string; old: string; isNew: boolean } {
      if (this.case === 'normal') return { title: `Bisheriger Highscore: ${orders(OLD[0]!)}`, old: '', isNew: false };
      return { title: 'Neuer Highscore!', old: this.case === 'first' ? 'Dein erstes Spiel' : `Bisher ${orders(OLD[0]!)}`, isNew: true };
    }

    // ---------- Startbildschirm ----------
    start() {
      this.button('green', 'Story fortsetzen', C, 553, 276, () => {});
      this.button('light', 'Neues Spiel', 119.5, 611, 122, () => {});
      this.button('light', 'Endloses Spiel', 262.5, 611, 144, this.again);
      this.own(addImage(this, 'gear', 360, 32));
      this.text(C, 651, 'Version 0.37.0', 'small');
      const best = String(orders(ranking(this.case)[0]!));
      const open = () => ({ a: () => this.listA(), b: () => this.listB(0), c: () => this.listC(0), d: () => this.listA() })[variant]();
      if (variant === 'a') this.button('light', `Highscore: ${best}`, 92, 31, 156, open);
      if (variant === 'b') {
        // Ein Bon, der am Truck klebt.
        this.slip(50, 292, 72, 66, 5);
        this.text(50, 311, 'Highscore', 'small');
        this.text(50, 336, best, 'title');
        this.taps.push({ x: 50, y: 325, w: 84, h: 80, act: open });
      }
      if (variant === 'd') this.neonSign(best, open);
      if (variant === 'c') {
        // Ein zweites Schild unter dem ersten, zwischen den Pfosten.
        for (const x of [130, 248]) this.own(this.add.rectangle(x, 188, 4, 16, 0x24262c));
        this.own(this.add.rectangle(189, 215, 182, 46, 0xdfe4e8).setRounded(13));
        this.own(this.add.rectangle(189, 215, 176, 40, 0x17181c).setRounded(10));
        const name = this.text(0, 215, 'Highscore', 'strong', TEXT.light, 0);
        const value = this.text(0, 215, best, 'heading', TEXT.yellow, 0);
        const wide = name.width + 10 + value.width;
        name.setX(189 - wide / 2);
        value.setX(189 - wide / 2 + name.width + 10);
        this.taps.push({ x: 189, y: 215, w: 186, h: 50, act: open });
      }
    }

    /** Ein Werbeschild mit Leuchtröhren ringsum. */
    neonSign(best: string, act: () => void) {
      const [x, y, w, h] = [189, 216, 196, 50];
      for (const at of [130, 248]) this.own(this.add.rectangle(at, 187, 4, 12, 0x24262c));
      this.own(this.add.rectangle(x, y, w, h, 0x17181c).setRounded(14));
      const tube = (color: number, core: number, inset: number) => {
        const g = this.own(this.add.graphics());
        const line = (width: number, tint: number, alpha: number) =>
          g.lineStyle(width, tint, alpha).strokeRoundedRect(x - w / 2 + inset, y - h / 2 + inset, w - 2 * inset, h - 2 * inset, 14 - inset);
        line(13, color, 0.14);
        line(9, color, 0.22);
        line(5, color, 1);
        line(1.6, core, 1);
        return g;
      };
      this.lights = [tube(0xff2f7d, 0xffd9e6, 1), tube(0xffc81e, 0xfff6d2, this.neon ? 7 : 1)];
      const name = this.text(0, y, 'Highscore', 'strong', TEXT.light, 0);
      const value = this.text(0, y, best, 'heading', TEXT.yellow, 0);
      const wide = name.width + 10 + value.width;
      name.setX(x - wide / 2);
      value.setX(x - wide / 2 + name.width + 10);
      this.taps.push({ x, y, w: w + 8, h: h + 4, act });
    }

    // ---------- D: Kassenbon für einen Arbeitstag ----------
    story(stars: number) {
      this.clear();
      const r = [R(1, 4, 3, 2, 31, 4, 33, 4, ''), null, R(5, 2, 1, 1, 74, 17, 45, 4, ''), R(8, 0, 0, 0, 88, 24, 42, 4, '')][stars]!;
      const title = stars === 0 ? 'Nicht geschafft' : stars === 3 ? 'Voller Erfolg!' : 'Geschafft!';
      const missing = ['Noch 18 $ bis zum ersten Stern', '', 'Noch 11 $ bis zum dritten Stern', ''][stars]!;
      const top = 22;
      const y = (n: number) => top + n;
      this.dim();
      this.slip(C, top, 304, 496);
      this.text(C, y(28), 'Pizza Rush', 'heading');
      this.text(C, y(51), 'Tag 1.5 · Freitag', 'small', TEXT.muted);
      this.dashes(y(68));
      [[r.perfect, 'perfekt'], [r.flawed, 'mit Fehlern'], [r.burnt, 'verbrannt'], [r.missed, 'verpasst']].forEach(([count, name], i) => {
        this.text(92, y(90 + i * 24), String(count), 'strong', TEXT.dark, 1);
        this.text(99, y(90 + i * 24), `×  ${name}`, 'strong', TEXT.dark, 0);
      });
      this.dashes(y(182));
      this.pair(y(203), 'Eingenommen', dollars(r.income), true, 66, 327);
      this.pair(y(227), 'Davon Trinkgeld', dollars(r.tips), false, 66, 327);
      this.pair(y(251), 'Ausgegeben', dollars(-r.spent), true, 66, 327);
      this.dashes(y(272));
      this.text(66, y(307), 'Gewinn', 'heading', TEXT.dark, 0);
      this.text(327, y(307), dollars(profit(r)), 'name', TEXT.dark, 1);
      this.dashes(y(342));
      const places = [C - 72, C, C + 72];
      for (const x of places) this.own(addImage(this, 'star-off', x, y(382), 0.9));
      this.text(C, y(424), missing, 'normal', TEXT.muted);
      this.slideIn();
      // Die Sterne landen einer nach dem anderen, zuletzt der Stempel.
      places.slice(0, stars).forEach((x, i) => {
        const star = this.own(addImage(this, 'star', x, y(382), 0.9));
        this.stampIn(star, 480 + i * 160);
      });
      this.stamp(y(464), title, '', stars === 0 ? 0xcf2222 : 0x1d8a35, 480 + stars * 160);
      this.button('light', stars ? 'Noch einmal' : 'Zur Karte', HALF.left, 588, HALF.width, () => this.step(0));
      this.button('green', stars ? 'Zur Karte' : 'Noch einmal', HALF.right, 588, HALF.width, () => this.step(0));
      document.documentElement.dataset.ready = 'story';
    }
    stampIn(target: GameObjects.Image | GameObjects.Container, delay: number) {
      const { scale } = target;
      target.setAlpha(0).setScale(scale * 1.7);
      this.tweens.add({ targets: target, alpha: 1, scale, delay, duration: 180, ease: 'Quad.easeIn' });
    }
    stamp(y: number, title: string, below: string, color: number, delay: number) {
      const ink = `#${color.toString(16).padStart(6, '0')}`;
      const stamp = this.own(this.add.container(C, y));
      stamp.add([
        this.add.rectangle(0, 0, 246, below ? 56 : 46, PAPER).setRounded(10).setStrokeStyle(4, color),
        addText(this, 0, below ? -8 : 0, title, 'heading', ink),
      ]);
      if (below) stamp.add(addText(this, 0, 15, below, 'small', ink));
      stamp.setAngle(-3);
      this.stampIn(stamp, delay);
    }
    /** Alles bis hierher läuft von oben herein, nur der dunkle Grund steht still. */
    slideIn() {
      for (const part of this.root.list.slice(1) as GameObjects.Image[]) {
        const { y } = part;
        part.y = y - 540;
        this.tweens.add({ targets: part, y, duration: 450, ease: 'Quad.easeOut' });
      }
    }

    // ---------- A: wie der Tagesabschluss ----------
    endA() {
      const r = NOW[this.case];
      const { title, old, isNew } = this.verdict();
      addPaper(this, this.own, { first: 66, size: 'normal', last: 593 });
      this.text(C, 66, 'Endloses Spiel', 'normal', TEXT.muted);
      this.text(C, 96, reason(r), 'title');
      this.text(C, 147, String(orders(r)), 'name');
      this.text(C, 184, 'Bestellungen abgefertigt', 'strong');
      if (isNew) {
        addField(this, this.own, 'news', 227, 50);
        this.text(C, 218, title, 'heading');
        this.text(C, 240, old, 'small', TEXT.muted);
      } else {
        this.own(this.add.rectangle(C, 227, FULL_WIDTH, 50, LINE, 0.4).setRounded(FIELD.corner));
        this.text(C, 227, title, 'strong');
      }
      this.pair(274, 'Perfekt', String(r.perfect));
      this.pair(299, 'Mit Fehlern', String(r.flawed));
      this.pair(324, 'Verpasste Kunden', String(r.missed));
      this.pair(349, 'Verbrannte Pizzen', String(r.burnt));
      this.rule(368);
      this.pair(388, 'Eingenommen', dollars(r.income));
      this.pair(411, 'Davon Trinkgeld', dollars(r.tips), false);
      this.pair(435, 'Ausgegeben', dollars(-r.spent));
      this.profitField(474, r);
      this.button('light', 'Zum Start', C, 535, FULL_WIDTH, this.home);
      this.button('green', 'Noch einmal', C, 593, FULL_WIDTH, this.again);
    }
    listA() {
      this.clear(); this.start(); this.taps = [];
      const top = ranking(this.case);
      const r = top[0]!;
      addPaper(this, this.own, { first: 76, last: 590 });
      this.text(C, 76, 'Highscore', 'title');
      this.text(C, 124, String(orders(r)), 'name');
      this.text(C, 161, `Bestellungen · ${r.date}`, 'normal', TEXT.muted);
      this.pair(193, 'Perfekt', String(r.perfect));
      this.pair(217, 'Mit Fehlern', String(r.flawed));
      this.pair(241, 'Verbrannte Pizzen', String(r.burnt));
      this.pair(265, 'Eingenommen', dollars(r.income));
      this.profitField(302, r);
      this.text(LEFT, 348, 'Top 5', 'heading', TEXT.dark, 0);
      this.text(252, 350, 'Gewinn', 'small', TEXT.muted, 1);
      this.text(RIGHT, 350, 'Bestell.', 'small', TEXT.muted, 1);
      for (let i = 0; i < 5; i++) {
        const y = 379 + i * 32;
        const x = top[i];
        if (i) this.rule(y - 16);
        this.text(LEFT, y, `${i + 1}.`, 'strong', TEXT.muted, 0);
        if (!x) { this.text(LEFT + 30, y, '–', 'normal', TEXT.muted, 0); continue; }
        this.text(LEFT + 30, y, x.date, 'normal', TEXT.muted, 0);
        this.text(252, y, dollars(profit(x)), 'normal', TEXT.muted, 1);
        this.text(RIGHT, y, String(orders(x)), 'heading', TEXT.dark, 1);
      }
      this.button('light', 'Schließen', C, 590, FULL_WIDTH, this.home);
    }

    // ---------- B: Kassenbon ----------
    /** Ein Stück Kassenbon mit gezacktem Rand unten, ab der Oberkante. */
    slip(x: number, top: number, w: number, h: number, tooth = 8) {
      const g = this.own(this.add.graphics());
      const draw = (dx: number, dy: number, color: number, alpha: number) => {
        const left = x - w / 2 + dx, right = x + w / 2 + dx, low = top + h + dy;
        const n = Math.round(w / (tooth * 2));
        g.fillStyle(color, alpha).beginPath().moveTo(left, top + dy).lineTo(right, top + dy).lineTo(right, low);
        for (let i = 1; i <= n * 2; i++) g.lineTo(right - (i * w) / (n * 2), low + (i % 2 ? tooth : 0));
        g.closePath().fillPath();
      };
      draw(2, 4, 0, 0.3);
      draw(0, 0, PAPER, 1);
    }
    dashes(y: number) {
      for (let x = 66; x <= 327; x += 9) this.own(this.add.rectangle(x, y, 5, 1.5, 0x9aa1a8));
    }
    receipt(r: Result, top: number, isEnd: boolean) {
      const y = (n: number) => top + n;
      this.slip(C, top, 304, isEnd ? 484 : 412);
      this.text(C, y(28), 'Pizza Rush', 'heading');
      this.text(C, y(51), `Endloses Spiel · ${r.date} · ${r.minutes} Min.`, 'small', TEXT.muted);
      this.dashes(y(68));
      const item = (at: number, count: number, name: string, value = '') => {
        this.text(92, y(at), String(count), 'strong', TEXT.dark, 1);
        this.text(99, y(at), `×  ${name}`, 'strong', TEXT.dark, 0);
        if (value) this.text(327, y(at), value, 'strong', TEXT.dark, 1);
      };
      item(90, r.perfect, 'perfekt');
      item(114, r.flawed, 'mit Fehlern');
      item(138, r.burnt, 'verbrannt');
      item(162, r.missed, 'verpasst');
      this.dashes(y(182));
      this.pair(y(203), 'Eingenommen', dollars(r.income), true, 66, 327);
      this.pair(y(227), 'Davon Trinkgeld', dollars(r.tips), false, 66, 327);
      this.pair(y(251), 'Ausgegeben', dollars(-r.spent), true, 66, 327);
      this.pair(y(275), 'Gewinn', dollars(profit(r)), true, 66, 327);
      this.dashes(y(296));
      this.text(66, y(331), 'Bestellungen', 'heading', TEXT.dark, 0);
      this.text(327, y(331), String(orders(r)), 'name', TEXT.dark, 1);
      this.dashes(y(366));
      this.text(C, y(388), `Geschlossen: ${reason(r)}`, 'strong', TEXT.bad);
    }
    endB() {
      const { title, old, isNew } = this.verdict();
      this.dim();
      const back = this.root.list[0] as GameObjects.Rectangle;
      this.receipt(NOW[this.case], 22, true);
      if (isNew) {
        // Der Stempel kommt, wenn der Bon da ist.
        const stamp = this.own(this.add.container(C, 465));
        stamp.add([
          this.add.rectangle(0, 0, 246, 56, PAPER).setRounded(10).setStrokeStyle(4, 0x1d8a35),
          addText(this, 0, -8, title, 'heading', TEXT.good),
          addText(this, 0, 15, old, 'small', TEXT.good),
        ]);
        stamp.setAngle(-3).setAlpha(0).setScale(1.7);
        this.tweens.add({ targets: stamp, alpha: 1, scale: 1, delay: 480, duration: 180, ease: 'Quad.easeIn' });
      } else this.text(C, 452, title, 'strong');
      this.button('light', 'Zum Start', HALF.left, 575, HALF.width, this.home);
      this.button('green', 'Noch einmal', HALF.right, 575, HALF.width, this.again);
      // Der Bon läuft von oben herein, der dunkle Grund steht still.
      const moving = this.root.list.slice(1) as (GameObjects.Image & { y: number })[];
      moving.forEach((part) => { if (part instanceof Object && part.y < 530) { const y = part.y; part.y = y - 520; this.tweens.add({ targets: part, y, duration: 450, ease: 'Quad.easeOut' }); } });
      back.setVisible(true);
    }
    listB(chosen: number) {
      this.clear(); this.start(); this.taps = [];
      const top = ranking(this.case);
      this.dim();
      this.text(C, 34, 'Highscore: Top 5', 'title', TEXT.light);
      for (let i = 0; i < 5; i++) {
        const r = top[i];
        const x = C + (i - 2) * 62;
        this.button(!r ? 'off' : i === chosen ? 'yellow' : 'light', r ? String(orders(r)) : '–', x, 86, 56, () => r && this.listB(i));
        this.text(x, 121, `Platz ${i + 1}`, 'small', i === chosen ? TEXT.yellow : TEXT.soft);
      }
      this.receipt(top[chosen]!, 140, false);
      this.button('light', 'Schließen', C, 606, FULL_WIDTH, this.home);
    }

    // ---------- C: Rangliste ----------
    /** Alle Plätze untereinander, einer davon aufgeklappt. */
    places(list: Result[], top: number, open: number, mine: number, choose: (i: number) => void) {
      let y = top;
      list.forEach((r, i) => {
        const place = i < 5 && !(mine === 5 && i === 5);
        const height = i === open ? 146 : 40;
        const mid = y + 20;
        if (i === mine) this.own(this.add.rectangle(C, y + height / 2, FULL_WIDTH, height - 2, FIELD.news.color, 0.34).setRounded(12));
        else if (i === open) this.own(this.add.rectangle(C, y + height / 2, FULL_WIDTH, height - 2, LINE, 0.35).setRounded(12));
        else if (i && i - 1 !== open && i - 1 !== mine) this.rule(y);
        this.text(60, mid, place ? `${i + 1}.` : '–', 'strong', TEXT.muted, 0);
        this.text(92, mid, String(orders(r)), 'heading', TEXT.dark, 0);
        this.text(126, mid, i === mine ? 'dieses Spiel' : r.date, 'normal', TEXT.muted, 0);
        this.text(333, mid, dollars(profit(r)), 'strong', profit(r) < 0 ? TEXT.bad : TEXT.good, 1);
        if (i === open) {
          const line = (n: number, name: string, value: string, left: number, right: number) => {
            this.text(left, y + 49 + n * 24, name, 'normal', TEXT.dark, 0);
            this.text(right, y + 49 + n * 24, value, 'normal', TEXT.dark, 1);
          };
          line(0, 'Perfekt', String(r.perfect), 60, 168);
          line(1, 'Mit Fehlern', String(r.flawed), 60, 168);
          line(2, 'Verbrannt', String(r.burnt), 60, 168);
          line(3, 'Verpasst', String(r.missed), 60, 168);
          line(0, 'Einnahmen', dollars(r.income), 190, 333);
          line(1, 'Trinkgeld', dollars(r.tips), 190, 333);
          line(2, 'Ausgaben', dollars(-r.spent), 190, 333);
          line(3, 'Dauer', `${r.minutes} Min.`, 190, 333);
        }
        this.taps.push({ x: C, y: mid, w: FULL_WIDTH, h: 40, act: () => choose(i) });
        y += height;
      });
    }
    endC(open?: number) {
      if (open !== undefined) this.clear();
      const r = NOW[this.case];
      const list = ranking(this.case);
      if (!list.includes(r)) list.push(r);
      const mine = list.indexOf(r);
      const { title, old, isNew } = this.verdict();
      addPaper(this, this.own, { first: 50, size: 'title', last: 600 });
      this.text(C, 46, reason(r), 'title');
      const big = this.text(0, 102, String(orders(r)), 'name', TEXT.dark, 0);
      const name = this.text(0, 110, 'Bestellungen', 'heading', TEXT.dark, 0);
      const wide = big.width + 10 + name.width;
      big.setX(C - wide / 2);
      name.setX(C - wide / 2 + big.width + 10);
      this.text(C, 150, isNew ? `${title} ${old}` : title, 'strong', isNew ? TEXT.good : TEXT.muted);
      this.places(list, 174, open ?? mine, mine, (i) => this.endC(i));
      this.button('light', 'Zum Start', HALF.left, 600, HALF.width, this.home);
      this.button('green', 'Noch einmal', HALF.right, 600, HALF.width, this.again);
    }
    listC(open: number) {
      this.clear(); this.start(); this.taps = [];
      const list = ranking(this.case);
      const last = 168 + list.length * 40 + 106 + 36;
      addPaper(this, this.own, { first: 98, last });
      this.text(C, 98, 'Highscore: Top 5', 'title');
      this.text(C, 130, 'Zahl der Bestellungen und Gewinn', 'normal', TEXT.muted);
      this.places(list, 152, open, -1, (i) => this.listC(i));
      this.button('light', 'Schließen', C, last, FULL_WIDTH, this.home);
    }
  }

  new Game({
    type: AUTO, parent: 'game', backgroundColor: '#141519', banner: false, audio: { noAudio: true },
    render: { maxTextures: 1, antialiasGL: false },
    scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: Math.round(WIDTH * PIXELS), height: Math.round(HEIGHT * PIXELS) },
    scene: [Demo],
  });
}
