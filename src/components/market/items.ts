/* Everyday Nigerian market items, grouped for the market list chips. */
export const MARKET_GROUPS: { id: string; label: string; items: string[] }[] = [
  { id: 'oils', label: 'Oils', items: ['Palm oil', 'Groundnut oil', 'Vegetable oil', 'Palm kernel oil', 'Coconut oil'] },
  {
    id: 'spices',
    label: 'Pepper & Spices',
    items: [
      'Fresh pepper (Ata rodo)', 'Tatashe', 'Dry pepper', 'Ground pepper', 'Curry', 'Thyme', 'Ginger', 'Garlic', 'Nutmeg',
      'Iru (locust beans)', 'Uziza seed', 'Seasoning cubes', 'Salt', 'Ogiri',
    ],
  },
  {
    id: 'veg',
    label: 'Vegetables',
    items: ['Tomatoes', 'Onions', 'Ugu (pumpkin leaf)', 'Waterleaf', 'Bitterleaf', 'Scent leaf', 'Okra', 'Garden egg', 'Cabbage', 'Carrots', 'Green beans', 'Cucumber'],
  },
  {
    id: 'grains',
    label: 'Grains & Tubers',
    items: ['Rice', 'Long grains rice', 'Short grains rice', 'Sand rice', 'Abakiliki rice', 'Basmati rice', 'Jasmine rice', 'Beans', 'Iron beans', 'Honey beans (Oloyin)', 'White beans', 'Garri', 'Yam', 'Irish potatoes', 'Sweet potatoes', 'Cocoyam', 'Plantain', 'Semovita', 'Pap (Ogi)', 'Corn', 'Cassava (fufu)'],
  },
  {
    id: 'soup',
    label: 'Soup Staples',
    items: ['Egusi', 'Ogbono', 'Crayfish', 'Stockfish', 'Dry fish', 'Periwinkle', 'Afang leaf', 'Atama leaf', 'Editan leaf', 'Ponmo', 'Snails'],
  },
  {
    id: 'protein',
    label: 'Meat & Fish',
    items: ['Chicken', 'Turkey', 'Goat meat', 'Beef', 'Fresh fish', 'Catfish', 'Eggs', 'Mackerel (Titus)'],
  },
  {
    id: 'provisions',
    label: 'Provisions',
    items: ['Sugar', 'Milk', 'Tea', 'Bread', 'Noodles', 'Spaghetti', 'Tomato paste', 'Sardine', 'Custard', 'Oats'],
  },
];

/* How each kind of item is measured when the shopper writes it down. */
const DEFAULT_UNITS = ['Cup', 'Custards', 'Bag', 'Truck'];
const UNITS: Record<string, string[]> = {
  oils: ['Cup', 'Bottle', 'Litre', 'Keg'],
  spices: ['Cup', 'Spoon', 'Pack', 'Bag'],
  veg: ['Piece', 'Bunch', 'Basket', 'Bag'],
  soup: ['Cup', 'Piece', 'Pack', 'Bag'],
  protein: ['Piece', 'Kg', 'Pack', 'Crate'],
  provisions: ['Pack', 'Tin', 'Carton', 'Bag'],
};
export const CUSTOM_UNITS = ['Piece', 'Pack', 'Bag', 'Kg'];
export function unitsFor(name: string): string[] {
  const group = MARKET_GROUPS.find((g) => g.items.some((i) => i.toLowerCase() === name.toLowerCase()));
  if (!group) return CUSTOM_UNITS;
  return UNITS[group.id] ?? DEFAULT_UNITS;
}
