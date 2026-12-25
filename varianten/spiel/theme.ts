import type { Stage } from '../../src/core/oven';

/** Ein Bild: Breite, Höhe in Spielpunkten, Zeichenfläche und Inhalt des SVG. */
export type Art = [w: number, h: number, box: string, svg: string];
export interface StageLook { badge: number; tint: number; symbol: string; ink: string }
export interface Theme {
  name: string;
  font: { fontFamily: string; fontStyle: string };
  titleFont: { fontFamily: string; fontStyle: string };
  fonts: [family: string, url: string][];
  page: string;
  radius: number;
  title: { size: number; color: string; stroke: string; strokeWidth: number; shadow: string; shadowY: number };
  hint: string;
  version: string;
  text: Record<'label' | 'box' | 'can' | 'oven' | 'shovel' | 'wish' | 'slip' | 'load' | 'alarm' | 'open' | 'mark' | 'light' | 'stroke' | 'good' | 'bad' | 'star' | 'money' | 'switchOn' | 'switchOff', string>;
  color: Record<'badgeLine' | 'money' | 'moneyLine' | 'alarm' | 'bar' | 'barLit' | 'barLine' | 'barLineLit' | 'pointer' | 'pointerLit' | 'frame' | 'frameLit' | 'trail' | 'splat' | 'mold', number>;
  stages: Record<Stage, StageLook>;
  art: Record<string, Art>;
}

export let T: Theme;
export const setTheme = (theme: Theme) => (T = theme);
/** Echte Bildpunkte je Spielpunkt. Im heutigen Spiel ist das immer 1, deshalb wirkt es auf dem iPhone unscharf. */
export const R = Math.min(3, Math.max(1, (Math.min(innerHeight / 844, innerWidth / 390) || 1) * devicePixelRatio));
export const W = 390;
export const H = 844;
