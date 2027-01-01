import type { GameObjects, Scene } from 'phaser';
import fredokaBold from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2?url';
import type { Point } from '../core/flight';
import {
  INGREDIENTS,
  isGarnish,
  isSprig,
  type Garnish,
  type Ingredient,
} from '../core/ingredients';
import type { Ticket } from '../core/tickets';
import { addImage, addWideImage, type ImageName } from '../images';
import { PIXELS } from '../screen';

// Food Truck in New York, siehe docs/stil.md. Die Bilder selbst liegen in src/images/.

/** Text ist mindestens doppelt so fein wie die Fläche, damit kleine Schrift klar bleibt. */
const resolution = Math.max(2, PIXELS);
const FONT = { fontFamily: 'Fredoka, system-ui, sans-serif', resolution };
const TITLE_FONT = { ...FONT, fontFamily: '"Fredoka Bold", system-ui, sans-serif' };

/** Alle Schriftgrößen des Spiels. Wofür jede gedacht ist, steht in docs/stil.md. */
const TEXT_SIZES = {
  small: 14,
  normal: 16,
  strong: 18,
  heading: 22,
  title: 30,
  shout: 42,
  name: 58,
};
export type TextSize = keyof typeof TEXT_SIZES;
/** Ab dieser Größe ist Text fett. */
const BOLD_FROM = TEXT_SIZES.heading;

export function loadFonts(scene: Scene): void {
  scene.load.font('Fredoka', fredoka, 'woff2');
  scene.load.font('Fredoka Bold', fredokaBold, 'woff2');
}

export const TEXT = {
  dark: '#1a1b20',
  light: '#ffffff',
  muted: '#6b7078',
  /** Nebensätze auf dunklem Grund. */
  soft: '#c5ccd2',
  yellow: '#ffd84a',
  outline: '#141519',
  /** Auf Papier. */
  good: '#1d8a35',
  bad: '#cf2222',
  /** Auf dunklem Grund. */
  goodLight: '#7be08a',
  badLight: '#ff9a8c',
};
/** Leuchtröhre um den Namen des Spiels, sonst nur im Hintergrund. */
export const NEON = '#ff2f7d';
/** Das Neonschild mit dem Highscore: Grund, Halter, Leuchtröhre und ihr heller Kern. */
export const SIGN = {
  ground: 0x17181c,
  alarm: 0xd81f1f,
  holder: 0x24262c,
  tube: 0xff2f7d,
  core: 0xffd9e6,
};
/** Kassenbon: Papier, gestrichelte Linien und die Ränder der Stempel, sonst wie `TEXT`. */
export const RECEIPT = { paper: 0xfffdf6, dash: 0x9aa1a8, good: 0x1d8a35, bad: 0xcf2222 };
/** Trennlinien auf Papier. */
export const LINE = 0xc5ccd2;
/** Farbige Felder auf Papier: was neu ist, was schwer ist, Gewinn und Verlust. */
export const FIELD = {
  news: { color: 0xffd23f, alpha: 0.28 },
  challenge: { color: 0xff6b35, alpha: 0.2 },
  good: { color: 0xe4f3e6, alpha: 1 },
  bad: { color: 0xfbe3e1, alpha: 1 },
  corner: 14,
};
/**
 * Wie dunkel es hinter einer Tafel ist. Steht das Spiel still, ist es dunkel, läuft es weiter,
 * bleibt es gut zu sehen.
 */
export const DIM = { stopped: 0.72, running: 0.5 };
/** Wischspur und Treffer. */
export const LIGHT = 0xffffff;
export const YELLOW = 0xffc81e;
export const MOLD_GREEN = 0xa4d92e;
/** Zeitbalken und Tacho: gut, es wird Zeit, zu spät. */
export const GREEN = 0x43b84c;
export const ORANGE = 0xf59324;
export const RED = 0xff3b30;
export const EMPTY_GREY = 0xd3d8dc;
/** Wischspur auf Papier, wo Weiß nicht zu sehen wäre. */
export const TRAIL_ON_PAPER = 0xf5a800;
/** Ein frischer Schnitt durch die Pizza: außen heller Teig, innen das Blech. */
export const CUT = { dough: 0xf0c07c, tray: 0x23262d };

const PULSE_MS = 800;
/** Gleichmäßiges Pulsieren für den Alarm am Ofen, zwischen 0 und 1. */
export const pulseAt = (time: number) => 0.5 + 0.5 * Math.sin((time / PULSE_MS) * 2 * Math.PI);

/** Lässt einen roten Knopf wie ein Warnlicht heller und dunkler werden. */
export function flash(button: GameObjects.Image | GameObjects.NineSlice, time: number): void {
  const light = Math.round(255 * (0.68 + 0.32 * pulseAt(time)));
  button.setTint((light << 16) | (light << 8) | light);
}

/** Wer am Gerät „Bewegung reduzieren“ eingestellt hat, sieht stehende Bilder. */
export const prefersStill = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hängt Bilder und Texte an die Ebene einer Station. Ausgeblendet kostet sie keine Bildrate. */
export function onLayer(layer: GameObjects.Layer) {
  return <T extends GameObjects.GameObject>(child: T): T => {
    layer.add(child);
    return child;
  };
}
export type Own = ReturnType<typeof onLayer>;

export function clearLayer(layer: GameObjects.Layer): void {
  // Anders als bei einem Container zerstört `removeAll(true)` hier nichts.
  for (const child of [...layer.list]) child.destroy();
}

/** Text in der Schrift des Spiels, ohne weitere Angabe mittig auf dem Punkt. */
export function addText(
  scene: Scene,
  x: number,
  y: number,
  text: string,
  size: TextSize,
  color: string,
  origin = 0.5,
): GameObjects.Text {
  const pixels = TEXT_SIZES[size];
  const font = pixels < BOLD_FROM ? FONT : TITLE_FONT;
  return scene.add
    .text(x, y, text, { ...font, fontSize: `${pixels}px`, color })
    .setOrigin(origin, 0.5);
}

/**
 * Eine Zutat, `size` Punkte breit. Sie sieht aus wie das, wonach der Spieler gerade greift: beim
 * Schneiden ganz wie im Flug, sonst geschnitten wie in der Schale. Extras gibt es nur in einer Form.
 */
export function addKind(
  scene: Scene,
  kind: Ingredient | Garnish,
  { x, y, size, whole = false }: { x: number; y: number; size: number; whole?: boolean },
): GameObjects.Image {
  if (isSprig(kind)) return addImage(scene, kind, x, y, size / 40);
  // Flaschen und Streuer sind schmal, dafür dürfen sie höher sein.
  if (isGarnish(kind)) return addImage(scene, kind, x, y, (size * 1.3) / 84);
  return whole
    ? addImage(scene, kind, x, y, size / 72)
    : addImage(scene, `cut-${kind}`, x, y, size / 36);
}

/** Welche Zutaten dort zu sehen sind, für Browser-Tests, etwa „cut-tomato cheese“. */
export function kindsIn(root: GameObjects.Container): string {
  const names = (parts: GameObjects.GameObject[]): string[] =>
    parts.flatMap((part) => {
      if ('list' in part) return names(part.list as GameObjects.GameObject[]);
      const name = 'texture' in part ? (part.texture as { key: string }).key : '';
      return (INGREDIENTS as readonly string[]).includes(name.replace('cut-', '')) ? [name] : [];
    });
  return names(root.list).join(' ');
}

/** Die runde Nummer einer Bestellung. Überall gleich, damit man sie wiedererkennt. */
export function addNumber(
  scene: Scene,
  { number, color }: Ticket,
  x: number,
  y: number,
  size: number,
): GameObjects.GameObject[] {
  // Die einzige freie Größe: Die Ziffern füllen den Kreis, mehr davon werden schmaler.
  const digits = size * [0.66, 0.66, 0.55, 0.42][Math.min(3, String(number).length)]!;
  return [
    addImage(scene, `number-${color}`, x, y, size / 46),
    scene.add
      .text(x, y - size * 0.02, String(number), {
        ...FONT,
        fontSize: `${digits}px`,
        color: TEXT.light,
      })
      .setOrigin(0.5),
  ];
}

/** Knöpfe und Schalter sind gleich hoch und gleich rund. */
export const BUTTON = { height: 51, corner: 16 };

export type ButtonLook = 'yellow' | 'green' | 'red' | 'light' | 'off';

/** Ein Knopf mit Text. Ist gerade nichts zu tun, ist er blass. */
export class Button {
  readonly root: GameObjects.Container;
  /** Was auf dem Knopf steht, ohne Knopf leer. */
  text = '';
  look: ButtonLook = 'off';
  private readonly paper: GameObjects.NineSlice;
  private readonly label: GameObjects.Text;

  constructor(
    scene: Scene,
    private readonly x: number,
    private readonly y: number,
    private readonly width: number,
  ) {
    const { height, corner } = BUTTON;
    this.paper = addWideImage(scene, 'button-off', { x: 0, y: 1.5, width, height, corner });
    // Ein langer Text bekommt zwei Zeilen, bevor er zu klein wird.
    this.label = addText(scene, 0, 0, '', 'strong', TEXT.muted)
      .setAlign('center')
      .setWordWrapWidth((width - 24) * 1.2);
    this.root = scene.add.container(x, y, [this.paper, this.label]).setVisible(false);
  }

  show(look: ButtonLook, text: string): void {
    if (look === this.look && text === this.text) return;
    this.look = look;
    this.text = text;
    this.paper.setTexture(`button-${look}` satisfies ImageName).clearTint();
    const color = {
      yellow: TEXT.dark,
      green: TEXT.light,
      red: TEXT.light,
      light: TEXT.dark,
      off: TEXT.muted,
    }[look];
    this.label.setText(text).setColor(color).setScale(1);
    this.label.setScale(Math.min(1, (this.width - 24) / this.label.width));
    this.root.setVisible(true);
  }

  /** Lässt ihn wie ein Warnlicht pulsieren, bis er wieder anders aussieht. */
  flash(time: number): void {
    flash(this.paper, time);
  }

  hide(): void {
    this.text = '';
    this.root.setVisible(false);
  }

  get center(): Point {
    return { x: this.x, y: this.y };
  }

  contains(x: number, y: number): boolean {
    return (
      this.root.visible &&
      Math.abs(x - this.x) <= this.width / 2 &&
      Math.abs(y - this.y) <= BUTTON.height / 2
    );
  }
}

/** Knöpfe, die etwas auslösen, etwa auf einer Tafel. */
export type Actions<Act> = readonly { readonly button: Button; readonly act: Act }[];

/** Was ein Tipp an dieser Stelle bewirkt. */
export const actionAt = <Act>(actions: Actions<Act>, { x, y }: Point): Act | null =>
  actions.find(({ button }) => button.contains(x, y))?.act ?? null;

/** Nur im Prototyp: wie warm die Pizza noch ist. */
export const HEAT = {
  hot: 0xff7a1f,
  warm: 0xf2b43c,
  cool: 0x4aa3e0,
  frame: 0x17181c,
  steam: 0xffffff,
};
