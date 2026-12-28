import type { Cameras, Scale } from 'phaser';
import type { Point } from './core/flight';

/** Größe des Spielfelds in Punkten, so groß wie die Fläche im Browser eines iPhones. Alle Maße beziehen sich darauf. */
export const WIDTH = 393;
export const HEIGHT = 659;

/** Reicht für die volle Auflösung der größten iPhones. Mehr kostet nur Bildrate. */
const MAX_PIXELS = 3.5;

/** Größe des Fensters. Ein Handy zählt immer als hochkant, es kann nach dem Laden gedreht werden. */
function windowSize(): [width: number, height: number] {
  const { innerWidth, innerHeight } = window;
  const turned = innerWidth > innerHeight && window.matchMedia('(pointer: coarse)').matches;
  return turned ? [innerHeight, innerWidth] : [innerWidth, innerHeight];
}

/** Bildpunkte je Punkt des Spielfelds, passend zur Größe, in der das Spiel zu sehen ist. */
function pixelsPerPoint(): number {
  const [width, height] = windowSize();
  const { devicePixelRatio } = window;
  const pixels = Math.min(width / WIDTH, height / HEIGHT) * devicePixelRatio;
  // Unter 1 nur auf den groben Testgeräten: Ein kleines Fenster kann noch größer gezogen werden.
  return Math.min(MAX_PIXELS, Math.max(Math.min(1, devicePixelRatio), pixels));
}
export const PIXELS = pixelsPerPoint();

/** Die Kamera vergrößert auf die echten Bildpunkte, die Szenen rechnen weiter in Punkten. */
export function useSharpCamera(camera: Cameras.Scene2D.Camera): void {
  camera.setOrigin(0).setZoom(PIXELS);
}

/** Stelle einer Berührung im Spielfeld. */
export function toField(scale: Scale.ScaleManager, event: PointerEvent): Point {
  return {
    x: scale.transformX(event.pageX) / PIXELS,
    y: scale.transformY(event.pageY) / PIXELS,
  };
}
