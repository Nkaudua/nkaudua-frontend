/* Turns a spoken sentence into order lines, e.g. "two live broilers and rice for 5000". */

export interface Entry {
  kind: 'cart' | 'list';
  id: string; // product id for the cart, item name for the market list
  name: string;
  aliases: string[];
}

export interface Heard {
  entry: Entry;
  qty: number;
  price?: number; // naira for one (market list only)
  note: string; // the spoken unit, e.g. "paint bucket"
}

const NUMBERS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};
const UNIT = '(?:paint buckets?|bags?|baskets?|buckets?|cups?|packs?|packets?|pieces?|litres?|liters?|bottles?|tubers?|birds?|crates?|kg|kilos?|paints?)';
const BEFORE = new RegExp(`(?:^| )(\\d{1,2}|${Object.keys(NUMBERS).join('|')}) (?:(${UNIT}) )?(?:of )?$`);
const AFTER = /^ ?(for|at) (?:n)?(\d+)( thousand|k)?( naira)?( each)?/;

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/₦\s*/g, 'n')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/* Accept "tomato" for "Tomatoes" and "broilers" for "Broiler". */
const forms = (alias: string) => {
  const a = normalise(alias);
  const singular = a.endsWith('oes') ? a.slice(0, -2) : a.endsWith('s') ? a.slice(0, -1) : a;
  return [...new Set([a, singular, `${singular}s`, `${singular}es`])];
};

export function parseOrder(transcript: string, catalog: Entry[]): Heard[] {
  const text = ` ${normalise(transcript)} `;
  const taken = new Array<boolean>(text.length).fill(false);
  const found: { entry: Entry; start: number; end: number }[] = [];

  // Longest names first, so "green beans" wins over "beans".
  const names = catalog
    .flatMap((entry) => [entry.name, ...entry.aliases].flatMap(forms).map((form) => ({ entry, form })))
    .sort((a, b) => b.form.length - a.form.length);

  for (const { entry, form } of names) {
    for (let at = text.indexOf(` ${form} `); at !== -1; at = text.indexOf(` ${form} `, at + 1)) {
      const start = at + 1;
      const end = start + form.length;
      if (taken.slice(start, end).some(Boolean)) continue;
      taken.fill(true, start, end);
      found.push({ entry, start, end });
    }
  }

  found.sort((a, b) => a.start - b.start);

  const lines: Heard[] = [];
  found.forEach(({ entry, start, end }, i) => {
    const before = text.slice(i ? found[i - 1].end : 0, start).replace(/^ /, '');
    const after = text.slice(end, found[i + 1]?.start ?? text.length);
    const q = before.match(BEFORE);
    const qty = q ? Math.max(1, NUMBERS[q[1]] ?? Number(q[1])) : 1;

    let price: number | undefined;
    const p = entry.kind === 'list' ? after.match(AFTER) : null;
    if (p) {
      const amount = Number(p[2]) * (p[3] ? 1000 : 1);
      // "3 yams for 6000" is the lot; "at 2000" or "... each" is the price of one.
      price = p[1] === 'for' && !p[5] ? Math.round(amount / qty) : amount;
    }

    const same = lines.find((l) => l.entry.kind === entry.kind && l.entry.id === entry.id);
    if (same) {
      same.qty += qty;
      same.price = price ?? same.price;
    } else {
      lines.push({ entry, qty, price, note: q?.[2] ?? '' });
    }
  });
  return lines;
}
