/* What did the shopper ask for? Plain rules, no AI service: price limits, product searches, "add the first and third". */
import { CATEGORIES, type Product } from '@/lib/products';

const NUMBER_WORDS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};
const NUM = `\\d+(?:\\.\\d+)?|${Object.keys(NUMBER_WORDS).join('|')}`;

export const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/₦\s*/g, 'n')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9.']+/g, ' ')
    .replace(/'/g, '')
    .replace(/\s\.|\.\s/g, ' ')
    .trim();

const amount = (n: string, unit?: string) => {
  const value = (NUMBER_WORDS[n] ?? Number(n)) * (unit === 'k' || unit === 'thousand' ? 1000 : 1);
  return Math.round(value);
};

/* "under 5k", "below N5,000", "more than three thousand naira" */
const LIMIT = new RegExp(`\\b(under|below|less than|lower than|cheaper than|not more than|within|up to|at most|maximum|max|over|above|more than|at least|from|minimum|min)\\s+(?:n)?(${NUM})\\s*(k|thousand)?(?:\\s*naira)?`, 'g');
const HIGH = /^(over|above|more than|at least|from|minimum|min)$/;

export function parsePrice(text: string) {
  let max: number | undefined;
  let min: number | undefined;
  const rest = text.replace(LIMIT, (_, word: string, n: string, unit: string | undefined) => {
    const value = amount(n, unit);
    if (HIGH.test(word)) min = value;
    else max = value;
    return ' ';
  });
  return { max, min, rest: rest.replace(/\s+/g, ' ').trim() };
}

const STOP = new Set(
  ('show me find search for i want need looking look do you have got any some the a an please can could would like to see get give list all of ' +
    'products product and or what whats is are there with in stock that cost costs price prices priced cheap cheaper naira n k thousand hello hi hey okay ok also now next more ' +
    'another something anything chicken chickens items item here your my on it its u we us just only them those these one ones kind kinds sort things thing ' +
    'add put buy order take include pick number no option everything first second third fourth fifth sixth seventh eighth last 1st 2nd 3rd 4th 5th 6th cart basket please thanks thank').split(' '),
);
const singular = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

export interface Query {
  groups: string[][]; // any group may match; every word inside a group must
  max?: number;
  min?: number;
  everything: boolean; // asked for no product in particular
}

export function parseQuery(text: string): Query {
  const { max, min, rest } = parsePrice(normalise(text));
  const groups = rest
    .split(/\b(?:and|or|plus)\b/)
    .map((part) => part.split(' ').filter((w) => w && !STOP.has(w)).map(singular))
    .filter((g) => g.length);
  return { groups, max, min, everything: groups.length === 0 };
}

/* Whole words only, so "live" does not match "liver". */
const words = (p: Product) => new Set(normalise(`${p.name} ${CATEGORIES.find((c) => c.id === p.category)?.name ?? ''}`).split(' ').map(singular));

export function searchProducts(products: Product[], q: Query): Product[] {
  return products
    .filter((p) => {
      if (q.max !== undefined && p.price > q.max) return false;
      if (q.min !== undefined && p.price < q.min) return false;
      if (q.groups.length === 0) return true;
      const h = words(p);
      return q.groups.some((g) => g.every((w) => h.has(w)));
    })
    .sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.popularity - a.popularity);
}

/* A sentence that asks to look at products, rather than to do something else. */
export const asksToSearch = (text: string) =>
  /\b(show|find|search|looking for|look for|do you (?:have|sell)|have you got|got any|what (?:do you|have you)|i want|i need|i would like|i'd like|list|see|anything|cheaper|under|below|over|above|more than|less than)\b/.test(normalise(text));

const ORDINALS: Record<string, number> = { first: 1, '1st': 1, second: 2, '2nd': 2, third: 3, '3rd': 3, fourth: 4, '4th': 4, fifth: 5, '5th': 5, sixth: 6, '6th': 6, seventh: 7, eighth: 8 };

/* "the first and third", "number 2", "two of the first", "all", "the last one" → which results, and how many of each. */
export function parseRefs(text: string, count: number): Map<number, number> {
  const t = normalise(text);
  const picks = new Map<number, number>();
  const put = (i: number, qty = 1) => {
    if (i >= 1 && i <= count) picks.set(i, (picks.get(i) ?? 0) + qty);
  };
  const ordinal = Object.keys(ORDINALS).join('|');
  const ref = `(?:${ordinal}|last|(?:number|no|item|option|product)\\s+(?:\\d+|${Object.keys(NUMBER_WORDS).join('|')}))`;
  const indexOf = (r: string) => (r === 'last' ? count : ORDINALS[r] ?? NUMBER_WORDS[r.split(/\s+/)[1]] ?? Number(r.split(/\s+/)[1]));

  // "two of the first": a quantity, then which one
  const withQty = new RegExp(`\\b(${NUM})\\s+(?:of\\s+)?(?:the\\s+)?(${ref})`, 'g');
  const used: [number, number][] = [];
  for (const m of t.matchAll(withQty)) {
    put(indexOf(m[2]), NUMBER_WORDS[m[1]] ?? Math.max(1, Number(m[1])));
    used.push([m.index!, m.index! + m[0].length]);
  }
  for (const m of t.matchAll(new RegExp(`\\b${ref}\\b`, 'g'))) {
    if (used.some(([a, b]) => m.index! >= a && m.index! < b)) continue;
    put(indexOf(m[0]));
  }
  if (!picks.size && /\b(all|everything|them all|all of them)\b/.test(t) && count) for (let i = 1; i <= count; i++) put(i);
  return picks;
}

export const wantsAdd = (t: string) => /\b(add|put|buy|order|include|i ll take|i will take|take|get me|pick)\b/.test(normalise(t));
export const wantsEnd = (t: string) => /\b(end|stop|bye|goodbye|close|exit|that is all|thats all|im done|i am done|done|no thanks|cancel)\b/.test(normalise(t));
export const wantsCartRead = (t: string) => /\b(what|whats|show|read|check|how much|total|how many)\b.*\b(cart|basket)\b|\b(cart|basket)\b.*\b(total|worth|have)\b/.test(normalise(t)) && !wantsGoCart(t);
export const wantsGoCart = (t: string) => /\b(go to|open|take me to|view|see|show me)\s+(?:the |my )?(cart|basket)\b/.test(normalise(t)) && !/\b(what|whats|how much|total)\b/.test(normalise(t));
export const wantsCheckout = (t: string) => /\b(check ?out|pay now|place (?:my |the )?order|proceed to (?:checkout|payment))\b/.test(normalise(t));
export const wantsHelp = (t: string) => /\b(help|what can you do|how does this work|how do i)\b/.test(normalise(t));
export const mentionsCart = (t: string) => /\b(cart|basket)\b/.test(normalise(t));

/* "Then" joins steps: "show me wings under 5k, then add the first one". */
export const steps = (text: string) =>
  text
    .split(/\b(?:and then|then|after that|and after that)\b|,\s*(?=add\b)/i)
    .map((s) => s.trim())
    .filter(Boolean);
