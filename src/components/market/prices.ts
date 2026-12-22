/* Fixed market prices, in naira, for one measurement of an item.
   PLACEHOLDER VALUES: edit them here until the backend can supply admin-set prices.
   When it can, replace priceFor() with a lookup against that API and keep everything else the same. */

type Row = Record<string, number>;

/* Grains are measured Cup / Custards / Bag / Truck. One cup price fills in the rest. */
const grain = (cup: number): Row => ({ Cup: cup, Custards: cup * 3, Bag: cup * 150, Truck: cup * 8000 });

const PRICES: Record<string, Row> = {
  Rice: grain(500),
  'Long grains rice': grain(550),
  'Short grains rice': grain(450),
  'Sand rice': grain(400),
  'Abakiliki rice': grain(400),
  'Basmati rice': grain(800),
  'Jasmine rice': grain(700),
  Beans: grain(600),
  'Iron beans': grain(600),
  'Honey beans (Oloyin)': grain(900),
  'White beans': grain(650),
  Garri: grain(300),
};

const table = new Map(Object.entries(PRICES).map(([name, row]) => [name.toLowerCase(), row]));

/* The fixed price for one measurement of an item, or undefined when no price has been set yet. */
export function priceFor(name: string, unit?: string): number | undefined {
  if (!unit) return undefined;
  return table.get(name.trim().toLowerCase())?.[unit];
}

/* What one of this list item costs: the fixed price when there is one, else what the shopper wrote. */
export const unitPrice = (item: { name: string; unit?: string; price?: number }) => priceFor(item.name, item.unit) ?? item.price;

/* Charged once on an order that includes market list items (we do the market shopping for the customer). */
export const MARKET_SERVICE_FEE = 1500;
