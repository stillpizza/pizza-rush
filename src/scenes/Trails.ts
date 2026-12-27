import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { LIGHT, type onLayer } from './look';

const TRAIL_MS = 140;

interface TrailPoint extends Point {
  time: number;
}

/** Die helle Spur hinter jedem wischenden Finger. */
export class Trails {
  private trails: TrailPoint[][] = [];
  private readonly current = new Map<number, TrailPoint[]>();
  private readonly graphics: GameObjects.Graphics;

  constructor(
    private readonly scene: Scene,
    own: ReturnType<typeof onLayer>,
  ) {
    this.graphics = own(scene.add.graphics().setDepth(6));
  }

  start(pointer: number, point: Point): void {
    const points = [{ ...point, time: this.scene.time.now }];
    this.current.set(pointer, points);
    this.trails.push(points);
  }

  move(pointer: number, point: Point): void {
    this.current.get(pointer)?.push({ ...point, time: this.scene.time.now });
  }

  release(pointer: number): void {
    this.current.delete(pointer);
  }

  releaseAll(): void {
    this.current.clear();
  }

  update(): void {
    const { now } = this.scene.time;
    const held = new Set(this.current.values());
    this.graphics.clear();
    this.trails = this.trails.filter((points) => {
      while (points[0] && now - points[0].time > TRAIL_MS) points.shift();
      points.slice(1).forEach((point, i) => {
        const before = points[i]!;
        this.graphics
          .lineStyle(((i + 1) / points.length) * 9, LIGHT, 0.9)
          .lineBetween(before.x, before.y, point.x, point.y);
      });
      return points.length > 0 || held.has(points);
    });
  }
}
