export const INGREDIENTS = ['tomato', 'mushroom', 'cheese', 'bacon'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];
