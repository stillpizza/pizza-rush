/** In der Reihenfolge der Knöpfe und der Tasten 1 bis 3. */
export const STATIONS = ['counter', 'prep', 'oven'] as const;
export type Station = (typeof STATIONS)[number];
