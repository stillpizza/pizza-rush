/** In der Reihenfolge der Schalen. */
export const INGREDIENTS = ['tomato', 'cheese', 'mushroom', 'bacon', 'salami', 'pepper', 'onion', 'broccoli'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];

/** Extras für die gebackene Pizza: Basilikum, Rucola und Parmesan. In der Reihenfolge der Schalen. */
export const GARNISHES = ['basil', 'rocket', 'parmesan'] as const;
export type Garnish = (typeof GARNISHES)[number];
