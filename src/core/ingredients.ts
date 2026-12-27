/** In der Reihenfolge der Schalen. */
export const INGREDIENTS = ['mushroom', 'tomato', 'cheese', 'bacon'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];

/** Extras für die gebackene Pizza: Basilikum, Rucola und Parmesan. In der Reihenfolge der Schalen. */
export const GARNISHES = ['basil', 'rocket', 'parmesan'] as const;
export type Garnish = (typeof GARNISHES)[number];
