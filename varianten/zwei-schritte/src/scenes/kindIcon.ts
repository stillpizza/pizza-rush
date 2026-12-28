import type { GameObjects, Scene } from 'phaser';
import type { Ingredient } from '../core/ingredients';
import { addImage } from '../images';

/**
 * Wegwerf-Schalter für die Frage „Wie erkennt man die Zutat vom Zettel in der Schale wieder?“
 * a: Der Zettel zeigt beim Belegen die geschnittene Zutat. b: Jedes Symbol zeigt beides.
 * c: Am Schild der Schale steht die ganze Zutat. 0: wie bisher.
 */
export const LOOK = new URLSearchParams(location.search).get('bild') ?? 'a';

/** Eine Zutat, `size` Punkte breit, so wie sie im aktuellen Schritt aussieht. */
export function addKind(
  scene: Scene,
  kind: Ingredient,
  { x, y, size, cut }: { x: number; y: number; size: number; cut: boolean },
): GameObjects.Image[] {
  const whole = (scale: number, dx = 0, dy = 0) =>
    addImage(scene, kind, x + dx, y + dy, (size * scale) / 72);
  const slice = (scale: number, dx = 0, dy = 0) =>
    addImage(scene, `cut-${kind}`, x + dx, y + dy, (size * scale) / 40);
  if (LOOK === 'b') return [whole(0.86, -size * 0.13, -size * 0.13), slice(0.72, size * 0.2, size * 0.24)];
  return LOOK === 'a' && cut ? [slice(1.12)] : [whole(1)];
}
