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
export const SPRIGS = ['basil', 'rocket', 'parmesan'] as const;
export const SEASONINGS = ['chili-oil', 'garlic-oil', 'chili', 'oregano'] as const;
export const GARNISHES = [...SPRIGS, ...SEASONINGS] as const;
export type Sprig = (typeof SPRIGS)[number];
export type Seasoning = (typeof SEASONINGS)[number];
export const isSeasoning = (kind: string): kind is Seasoning => (SEASONINGS as readonly string[]).includes(kind);
export const isSprig = (kind: string): kind is Sprig => (SPRIGS as readonly string[]).includes(kind);
export const isOil = (kind: Seasoning) => kind === 'chili-oil' || kind === 'garlic-oil';
export type Garnish = (typeof GARNISHES)[number];

export const isGarnish = (kind: Ingredient | Garnish): kind is Garnish =>
  (GARNISHES as readonly string[]).includes(kind);
