/** In der Reihenfolge der Knöpfe und der Tasten 1 bis 4. */
export const STATIONS = ['counter', 'prep', 'oven', 'finish'] as const;
export type Station = (typeof STATIONS)[number];
