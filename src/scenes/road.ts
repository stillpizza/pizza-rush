import type { Point } from '../core/flight';
import type { DayId } from '../core/story';

/** Die Straße der Karte, von links unten bis zur Brücke. Alle Stücke laufen waagerecht oder senkrecht. */
const CORNERS: readonly Point[] = [
  { x: -40, y: 548 },
  { x: 340, y: 548 },
  { x: 340, y: 436 },
  { x: 54, y: 436 },
  { x: 54, y: 324 },
  { x: 340, y: 324 },
  { x: 340, y: 212 },
  { x: 196, y: 212 },
];

/** Wo ein Tag auf der Karte liegt und wie weit der Food Truck bis zu seinem Halt daneben fährt. */
export const STOPS: Record<DayId, Point & { readonly length: number }> = {
  '1.1': { x: 96, y: 548, length: 200 },
  '1.2': { x: 286, y: 548, length: 262 },
  '1.3': { x: 286, y: 436, length: 610 },
  '1.4': { x: 96, y: 436, length: 672 },
  '1.5': { x: 96, y: 324, length: 996 },
  '1.6': { x: 286, y: 324, length: 1058 },
  '1.7': { x: 262, y: 212, length: 1302 },
};

/** Der Weg vom Anfang der Straße, so weit er reicht, Ecke für Ecke. */
export function roadUpTo(length: number): Point[] {
  const path = [CORNERS[0]!];
  let left = length;
  for (const corner of CORNERS.slice(1)) {
    const from = path.at(-1)!;
    const full = Math.abs(corner.x - from.x) + Math.abs(corner.y - from.y);
    const share = Math.min(1, left / full);
    path.push({
      x: from.x + (corner.x - from.x) * share,
      y: from.y + (corner.y - from.y) * share,
    });
    left -= full;
    if (left <= 0) break;
  }
  return path;
}
