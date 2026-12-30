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
export const MEATS: readonly Ingredient[] = ['salami', 'bacon'];

/** Extras aus einer Schale: Basilikum, Rucola und Parmesan. */
export const SPRIGS = ['basil', 'rocket', 'parmesan'] as const;
export type Sprig = (typeof SPRIGS)[number];
/** Extras aus einer Flasche oder einem Streuer: Chiliöl, Knoblauchöl, Chiliflocken und Oregano. */
export const SEASONINGS = ['chili-oil', 'garlic-oil', 'chili', 'oregano'] as const;
export type Seasoning = (typeof SEASONINGS)[number];
/** Alle Extras für die gebackene Pizza. */
export const GARNISHES = [...SPRIGS, ...SEASONINGS] as const;
export type Garnish = (typeof GARNISHES)[number];

export const isGarnish = (kind: Ingredient | Garnish): kind is Garnish =>
  (GARNISHES as readonly string[]).includes(kind);
export const isSprig = (kind: Ingredient | Garnish): kind is Sprig =>
  (SPRIGS as readonly string[]).includes(kind);
export const isOil = (kind: Garnish): kind is 'chili-oil' | 'garlic-oil' =>
  kind === 'chili-oil' || kind === 'garlic-oil';
