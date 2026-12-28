export const INGREDIENTS = [
  'mushroom',
  'tomato',
  'cheese',
  'bacon',
  'salami',
  'pepper',
  'onion',
  'broccoli',
  'corn',
  'olive',
  'eggplant',
  'mozzarella',
] as const;
export type Ingredient = (typeof INGREDIENTS)[number];

/** Geriebener Käse und Mozzarella. In einer Bestellung steht höchstens einer davon. */
export const CHEESES: readonly Ingredient[] = ['cheese', 'mozzarella'];

/** Extras für die gebackene Pizza: Basilikum, Rucola und Parmesan. In der Reihenfolge der Schalen. */
export const GARNISHES = ['basil', 'rocket', 'parmesan'] as const;
export type Garnish = (typeof GARNISHES)[number];

export const isGarnish = (kind: Ingredient | Garnish): kind is Garnish =>
  (GARNISHES as readonly string[]).includes(kind);
