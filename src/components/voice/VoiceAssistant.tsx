'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff, PhoneOff, Plus, X } from 'lucide-react';
import { useMarketCatalog } from '@/components/market/MarketCatalog';
import { useMarketList } from '@/components/market/useMarketList';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { cn, naira } from '@/lib/format';
import { interpretVoice, type VoiceAction } from '@/lib/voice-ai';
import type { Product } from '@/lib/products';
import { asksToSearch, mentionsCart, parseQuery, parseRefs, searchProducts, steps, wantsAdd, wantsCartRead, wantsCheckout, wantsEnd, wantsGoCart, wantsHelp } from './intent';
import { parseOrder, type Entry } from './parse';
import { engine, OPEN_VOICE, PROBLEMS, speechSupported, type Recognition } from './support';

type Status = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused';

const SHORT: Record<string, string[]> = {
  'chicken-drumsticks': ['drumsticks'],
  'chicken-wings': ['wings'],
  'chicken-thighs': ['thighs'],
  'breast-fillet': ['breast fillet', 'chicken breast'],
  'gizzard-pack': ['gizzard', 'gizzard and liver'],
};

const SHOWN = 6;
const TRY = 'Show me wings and drumsticks under ₦6,000, then add the first one to my cart';
const say = (price: number) => `${price.toLocaleString('en-NG')} naira`;
const STATUS: Record<Status, string> = { idle: 'Ready', listening: 'Listening...', thinking: 'One moment...', speaking: 'Speaking...', paused: 'Tap the mic to talk' };

export default function VoiceAssistant() {
  const supported = useSyncExternalStore(() => () => {}, speechSupported, () => false);
  const router = useRouter();
  const cart = useCart();
  const products = useProducts();
  const list = useMarketList();
  const { names } = useMarketCatalog();
  // "Fresh pepper (Ata rodo)" can be asked for by either name. Chicken itself is sold in the store, so it is not a market list item here.
  const MARKET = useMemo<Entry[]>(() => names.filter((name) => name !== 'Chicken').map((name) => ({ kind: 'list', id: name, name, aliases: name.match(/^(.*) \((.*)\)$/)?.slice(1) ?? [] })), [names]);

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState('');
  const [results, setResults] = useState<Product[]>([]);

  const alive = useRef(false);
  const session = useRef<Recognition | null>(null);
  const quiet = useRef(0);
  const shown = useRef<Product[]>([]);
  const handler = useRef<(text: string) => Promise<void>>(async () => {});
  const aiOff = useRef(false); // no key on the server, so stop asking
  const history = useRef<{ said: string; reply: string }[]>([]);

  const speak = useCallback((text: string) => {
    setReply(text);
    setStatus('speaking');
    return new Promise<void>((done) => {
      const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
      if (!synth) return done();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-NG';
      u.onend = () => done();
      u.onerror = () => done();
      synth.speak(u);
      setTimeout(done, Math.min(30_000, 2500 + text.length * 90)); // never get stuck waiting
    });
  }, []);

  const listen = useCallback(() => {
    const Engine = engine();
    if (!alive.current || !Engine) return;
    window.speechSynthesis?.cancel();
    session.current?.abort();
    const r = new Engine();
    r.lang = 'en-NG';
    r.interimResults = true;
    r.continuous = false;
    let text = '';
    let code = '';
    r.onresult = (e) => {
      text = Array.from(e.results, (x) => x[0].transcript).join(' ');
      setHeard(text);
    };
    r.onerror = (e) => {
      code = e.error;
    };
    r.onend = () => {
      if (session.current !== r || !alive.current) return;
      session.current = null;
      if (text.trim()) {
        quiet.current = 0;
        void handler.current(text);
      } else if (PROBLEMS[code]) {
        setReply(PROBLEMS[code]);
        setStatus('paused');
      } else if (++quiet.current >= 2) {
        setReply('I did not hear anything. Tap the mic when you are ready.');
        setStatus('paused');
      } else listen();
    };
    session.current = r;
    setHeard('');
    setStatus('listening');
    r.start();
  }, []);

  const end = useCallback(() => {
    alive.current = false;
    session.current?.abort();
    session.current = null;
    window.speechSynthesis?.cancel();
    setOpen(false);
    setStatus('idle');
    setResults([]);
    shown.current = [];
    setHeard('');
  }, []);

  const start = useCallback(async () => {
    if (alive.current) return;
    alive.current = true;
    quiet.current = 0;
    setOpen(true);
    setResults([]);
    shown.current = [];
    history.current = [];
    setHeard('');
    await speak('Hi! What would you like today? You can say, show me wings under six thousand naira.');
    listen();
  }, [listen, speak]);

  useEffect(() => {
    const open = () => void start();
    window.addEventListener(OPEN_VOICE, open);
    return () => window.removeEventListener(OPEN_VOICE, open);
  }, [start]);
  useEffect(() => () => {
    alive.current = false;
    session.current?.abort();
    window.speechSynthesis?.cancel();
  }, []);

  /* Put picked products in the cart and say what happened. */
  const addToCart = (picks: [Product, number][]) => {
    const added: string[] = [];
    const sold: string[] = [];
    let extra = 0;
    for (const [p, qty] of picks) {
      if (!p.inStock) {
        sold.push(p.name);
        continue;
      }
      cart.add(p.id, qty);
      added.push(`${qty} ${p.name}`);
      extra += qty * p.price;
    }
    const parts: string[] = [];
    if (added.length) parts.push(`Added ${added.join(' and ')} to your cart. Your cart total is ${say(cart.subtotal + extra)}.`);
    if (sold.length) parts.push(`${sold.join(' and ')} ${sold.length > 1 ? 'are' : 'is'} out of stock.`);
    return parts.join(' ');
  };

  /* Show a set of products on screen and read out the first few. */
  const showProducts = (found: Product[]) => {
    shown.current = found.slice(0, SHOWN);
    setResults(shown.current);
    if (!found.length) return 'I could not find that. Try another name, or a different price.';
    const top = shown.current.slice(0, 3).map((p, i) => `${i + 1}, ${p.name}, ${say(p.price)}`).join('. ');
    const more = found.length > shown.current.length ? ` I am showing the first ${SHOWN}.` : '';
    return `I found ${found.length} product${found.length > 1 ? 's' : ''}.${more} ${top}.`;
  };

  /* Carry out what the AI decided. Returns what to say, or '__end__'. */
  const perform = (actions: VoiceAction[]): string[] => {
    const out: string[] = [];
    let batch: [Product, number][] = [];
    const flush = () => {
      if (batch.length) out.push(addToCart(batch));
      batch = [];
    };
    for (const a of actions) {
      if (a.type === 'add_to_cart') {
        const p = products.find((x) => x.id === a.productId);
        if (p) batch.push([p, a.quantity]);
        continue;
      }
      flush();
      if (a.type === 'show_products') {
        const found = a.productIds.map((id) => products.find((x) => x.id === id)).filter((x): x is Product => !!x);
        out.push(showProducts(found));
      } else if (a.type === 'add_to_market_list') {
        const current = list.items.find((i) => i.name.toLowerCase() === a.item.toLowerCase());
        list.add(a.item);
        list.setQty(a.item, (current?.qty ?? 0) + a.quantity);
        if (a.pricePerUnit) list.setPrice(a.item, a.pricePerUnit);
        out.push(`Added ${a.quantity} ${a.item} to your market list.`);
      } else if (a.type === 'read_cart') {
        out.push(cart.count ? `You have ${cart.count} item${cart.count > 1 ? 's' : ''} in your cart, ${say(cart.subtotal)} in total.` : 'Your cart is empty.');
      } else if (a.type === 'go_to_cart') {
        router.push('/cart');
        out.push('Opening your cart.');
      } else if (a.type === 'checkout') {
        router.push('/checkout');
        out.push('Taking you to checkout.');
      } else if (a.type === 'help') {
        out.push(`You can ask for products, like ${TRY.toLowerCase().replace('₦', 'N')}. You can also say, what is in my cart, or, go to checkout.`);
      } else if (a.type === 'end') {
        return ['__end__'];
      }
    }
    flush();
    return out;
  };

  const understand = (part: string): string => {
    if (wantsEnd(part)) return '__end__';
    if (wantsHelp(part)) return `You can ask for products, like ${TRY.toLowerCase().replace('₦', 'N')}. You can also say, what is in my cart, or, go to checkout.`;
    if (wantsCheckout(part)) {
      router.push('/checkout');
      return 'Taking you to checkout.';
    }
    if (wantsGoCart(part)) {
      router.push('/cart');
      return 'Opening your cart.';
    }
    if (wantsCartRead(part) || (mentionsCart(part) && !wantsAdd(part))) {
      return cart.count ? `You have ${cart.count} item${cart.count > 1 ? 's' : ''} in your cart, ${say(cart.subtotal)} in total.` : 'Your cart is empty.';
    }

    // "add the first and third"
    const refs = parseRefs(part, shown.current.length);
    const words = part.trim().split(/\s+/).length;
    if (refs.size && (wantsAdd(part) || words <= 5)) {
      if (refs.size > SHOWN) return 'That is a lot at once. Tell me which ones by number.';
      return addToCart([...refs].map(([i, qty]) => [shown.current[i - 1], qty]));
    }
    if (wantsAdd(part) && shown.current.length && /\b(all|everything)\b/i.test(part)) {
      return shown.current.length <= SHOWN ? addToCart(shown.current.map((p) => [p, 1])) : 'That is a lot at once. Tell me which ones by number.';
    }

    // "add two wings and a bag of rice"
    if (wantsAdd(part)) {
      // Store products go to the cart. Other groceries go to the market list. Saying "cart" or "market list" decides it.
      const cartItems = products.map((p): Entry => ({ kind: 'cart', id: p.id, name: p.name, aliases: SHORT[p.id] ?? [] }));
      const entries = /\bmarket list\b/i.test(part) ? MARKET : /\b(cart|basket)\b/i.test(part) ? cartItems : [...cartItems, ...MARKET];
      const lines = parseOrder(part, entries);
      if (lines.length) {
        const said: string[] = [];
        const toCart: [Product, number][] = [];
        for (const h of lines) {
          if (h.entry.kind === 'cart') {
            const p = products.find((x) => x.id === h.entry.id);
            if (p) toCart.push([p, h.qty]);
            continue;
          }
          const current = list.items.find((i) => i.name.toLowerCase() === h.entry.name.toLowerCase());
          list.add(h.entry.name);
          list.setQty(h.entry.name, (current?.qty ?? 0) + h.qty);
          if (h.price) list.setPrice(h.entry.name, h.price);
          said.push(`${h.qty} ${h.entry.name}`);
        }
        const text = toCart.length ? addToCart(toCart) : '';
        return [text, said.length ? `Added ${said.join(' and ')} to your market list.` : ''].filter(Boolean).join(' ');
      }
    }

    // "show me frozen wings under 6000"
    const q = parseQuery(part);
    if (asksToSearch(part) || !q.everything || wantsAdd(part)) return showProducts(searchProducts(products, q));
    return 'Sorry, I did not catch that. Try asking for a product, like wings, or say help.';
  };

  handler.current = async (text: string) => {
    setStatus('thinking');
    let replies: string[] | null = null;

    // First choice: the AI. If it is off, busy or fails, the built-in rules below take over.
    if (!aiOff.current) {
      try {
        const r = await interpretVoice({ text, shown: shown.current.map((p) => p.id), history: history.current });
        if (r.ok) {
          replies = perform(r.actions);
          if (r.say) replies.push(r.say);
        } else if (r.reason === 'off') aiOff.current = true;
      } catch {
        /* network trouble: fall back */
      }
    }
    if (!alive.current) return;
    if (!replies?.length) {
      replies = [];
      for (const part of steps(text)) {
        const r = understand(part);
        replies.push(r);
        if (r === '__end__') break;
      }
    }

    if (replies.includes('__end__')) {
      await speak('Okay, bye!');
      end();
      return;
    }
    // A search that nothing followed: tell them what to do next.
    if (/^I found \d/.test(replies[replies.length - 1] ?? '')) replies.push('Say add the first one, or tell me what else you would like.');
    const spoken = replies.join(' ');
    history.current = [...history.current, { said: text, reply: spoken }].slice(-3);
    await speak(spoken);
    if (alive.current) listen();
  };

  if (!supported) return null;

  const busy = status === 'listening' || status === 'speaking';

  return (
    <>
      <button
        type="button"
        aria-label={open ? 'Stop the voice assistant' : 'Shop by voice'}
        aria-expanded={open}
        onClick={() => (open ? end() : void start())}
        className="fixed bottom-24 right-4 z-[90] grid size-14 place-items-center rounded-full bg-gradient-to-b from-[#a62bcb] to-[#6c078d] text-white shadow-lift transition active:scale-95 md:bottom-6 md:right-6"
      >
        <Mic size={26} />
        {busy && <span aria-hidden className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-white bg-[#1a8a3a]" />}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Voice shopping"
          className="fixed bottom-[10.5rem] right-4 z-[100] flex max-h-[calc(100dvh-13rem)] w-[min(22rem,calc(100vw-2rem))] flex-col rounded-3xl bg-white p-4 text-ink shadow-lift md:bottom-24 md:right-6 md:max-h-[calc(100dvh-8rem)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Voice shopping</span>
            <button type="button" aria-label="End" onClick={end} className="grid size-8 place-items-center rounded-full text-muted hover:bg-cream"><X size={16} /></button>
          </div>

          <div className="overflow-y-auto">
            <div className="py-2 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-b from-[#a62bcb] to-[#6c078d] text-white ring-4 ring-brand-100">
                <Mic size={28} />
              </span>
              <p className="mt-2 text-sm font-bold">Ñkaudua Assistant</p>
              <p className="text-xs text-muted" aria-live="polite">{STATUS[status]}</p>
              <div aria-hidden className="mx-auto mt-2 flex h-6 items-center justify-center gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={cn('h-5 w-1 origin-center rounded-full bg-brand-700', busy ? 'animate-[wave_0.9s_ease-in-out_infinite]' : 'scale-y-[0.3]')}
                    style={{ animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </div>
            </div>

            {heard && <p className="mb-2 text-center text-sm italic text-ink-2">“{heard}”</p>}
            <p className="mb-3 text-center text-[13px] leading-snug text-muted">{reply || `Try “${TRY}”`}</p>

            {results.length > 0 && (
              <ol className="mb-3 space-y-2">
                {results.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-2.5 rounded-xl bg-cream p-2">
                    <span className="grid size-6 flex-none place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">{i + 1}</span>
                    <span className="relative size-11 flex-none overflow-hidden rounded-lg">
                      <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm">
                      <b className="block truncate">{p.name}</b>
                      <span className="text-xs text-muted">{p.inStock ? `${naira(p.price)} / ${p.unit}` : 'Out of stock'}</span>
                    </span>
                    <button type="button" aria-label={`Add ${p.name} to cart`} disabled={!p.inStock} onClick={() => cart.add(p.id, 1)} className="grid size-8 flex-none place-items-center rounded-lg bg-brand-700 text-white disabled:opacity-40">
                      <Plus size={16} />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="mt-1 flex items-center justify-center gap-4 border-t border-line pt-3">
            <button
              type="button"
              aria-label={status === 'listening' ? 'Pause listening' : 'Talk'}
              onClick={() => {
                if (status === 'listening') {
                  session.current?.abort();
                  session.current = null;
                  setStatus('paused');
                } else {
                  quiet.current = 0;
                  listen();
                }
              }}
              className="grid size-11 place-items-center rounded-full border border-line text-brand-700 hover:bg-brand-50"
            >
              {status === 'listening' ? <Mic size={20} /> : <MicOff size={20} />}
            </button>
            <button type="button" onClick={end} className="inline-flex h-11 items-center gap-2 rounded-full bg-danger px-6 text-sm font-bold text-white">
              <PhoneOff size={16} /> End
            </button>
          </div>
        </section>
      )}
    </>
  );
}
