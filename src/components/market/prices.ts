/* Starting prices, in naira, for one measurement of an item. PLACEHOLDER VALUES.
   The shop uses these until an admin saves the market list in the admin panel (Supabase), which then takes over.
   The "Use the built-in list" button in the admin panel copies these into the database. */

type Row = Record<string, number>;

/* Grains are measured Cup / Custards / Bag / Truck. One cup price fills in the rest. */
const grain = (cup: number): Row => ({ Cup: cup, Custards: cup * 3, Bag: cup * 150, Truck: cup * 8000 });

export const DEFAULT_PRICES: Record<string, Row> = {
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


/* Charged once on an order that includes market list items (we do the market shopping for the customer). */
export const MARKET_SERVICE_FEE = 1500;
