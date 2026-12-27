/** In der Reihenfolge der Schalen. */
export const INGREDIENTS = ['mushroom', 'tomato', 'cheese', 'bacon'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];
