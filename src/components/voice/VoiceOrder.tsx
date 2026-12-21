'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Mic, X } from 'lucide-react';
import { MARKET_GROUPS } from '@/components/market/items';
import { useMarketList } from '@/components/market/useMarketList';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { cn, naira } from '@/lib/format';
import { parseOrder, type Entry, type Heard } from './parse';

/* The parts of the Web Speech API used here (TypeScript doesn't ship types for it). */
interface Recognition {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
  start: () => void;
  abort: () => void;
}
type SpeechWindow = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const engine = () => {
  const w = window as unknown as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const SHORT: Record<string, string[]> = {
  'chicken-drumsticks': ['drumsticks'],
  'chicken-wings': ['wings'],
  'chicken-thighs': ['thighs'],
  'breast-fillet': ['breast fillet', 'chicken breast'],
  'gizzard-pack': ['gizzard', 'gizzard and liver'],
};

// "Fresh pepper (Ata rodo)" can be asked for by either name.
const MARKET: Entry[] = MARKET_GROUPS.flatMap((g) => g.items).map((name) => ({ kind: 'list', id: name, name, aliases: name.match(/^(.*) \((.*)\)$/)?.slice(1) ?? [] }));

const PROBLEMS: Record<string, string> = {
  'not-allowed': 'The microphone is blocked. Allow it in your browser settings, then try again.',
  'no-speech': 'We didn’t hear anything. Try again.',
  'audio-capture': 'No microphone was found.',
  network: 'Voice needs an internet connection.',
};

export default function VoiceOrder({ className }: { className?: string }) {
  const supported = useSyncExternalStore(() => () => {}, () => Boolean(engine()), () => false);
  const cart = useCart();
  const products = useProducts();
  const list = useMarketList();
  const dialog = useRef<HTMLDialogElement>(null);
  const session = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [problem, setProblem] = useState('');
  const [skipped, setSkipped] = useState<string[]>([]);

  useEffect(() => () => session.current?.abort(), []);
  if (!supported) return null;

  const heard = parseOrder(transcript, [...products.map((p): Entry => ({ kind: 'cart', id: p.id, name: p.name, aliases: SHORT[p.id] ?? [] })), ...MARKET]);
  const soldOut = (h: Heard) => h.entry.kind === 'cart' && !products.find((p) => p.id === h.entry.id)?.inStock;
  const chosen = heard.filter((h) => !skipped.includes(h.entry.id) && !soldOut(h));

  const listen = () => {
    const Engine = engine();
    if (!Engine) return;
    session.current?.abort();
    const r = new Engine();
    r.lang = 'en-NG';
    r.interimResults = true;
    r.onresult = (e) => setTranscript(Array.from(e.results, (result) => result[0].transcript).join(' '));
    r.onerror = (e) => {
      if (session.current === r && e.error !== 'aborted') setProblem(PROBLEMS[e.error] ?? 'Voice didn’t work. Try again.');
    };
    r.onend = () => {
      if (session.current === r) setListening(false);
    };
    session.current = r;
    setTranscript('');
    setProblem('');
    setSkipped([]);
    setListening(true);
    r.start();
  };

  const close = () => dialog.current?.close();

  const confirm = () => {
    for (const h of chosen) {
      if (h.entry.kind === 'cart') {
        cart.add(h.entry.id, h.qty);
        continue;
      }
      const current = list.items.find((i) => i.name.toLowerCase() === h.entry.name.toLowerCase());
      list.add(h.entry.name);
      list.setQty(h.entry.name, (current?.qty ?? 0) + h.qty);
      if (h.price) list.setPrice(h.entry.name, h.price);
      if (h.note && !current?.note) list.setNote(h.entry.name, h.note);
    }
    const toCart = chosen.filter((h) => h.entry.kind === 'cart').length;
    const toList = chosen.length - toCart;
    cart.notify(['Added', toCart && `${toCart} to Cart`, toList && `${toList} to Market List`].filter(Boolean).join(' · '));
    close();
  };

  return (
    <>
      <button
        type="button"
        aria-label="Order by voice"
        onClick={() => {
          dialog.current?.showModal();
          listen();
        }}
        className={cn('grid size-9 flex-none place-items-center rounded-lg text-brand-700 hover:bg-brand-50', className)}
      >
        <Mic size={20} />
      </button>

      <dialog
        ref={dialog}
        aria-label="Voice order"
        onClose={() => {
          session.current?.abort();
          session.current = null;
          setListening(false);
        }}
        className="m-auto max-h-[85dvh] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-white p-5 text-left text-ink shadow-lift backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Voice order</h2>
          <button type="button" aria-label="Close" onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-cream">
            <X size={18} />
          </button>
        </div>

        <div className="py-3 text-center">
          <span className={cn('mx-auto grid size-16 place-items-center rounded-full bg-brand-800 text-white', listening && 'animate-pulse ring-8 ring-brand-100')}>
            <Mic size={28} />
          </span>
          <p className="mt-3 text-sm font-semibold" aria-live="polite">
            {listening ? 'Listening...' : problem || (transcript ? 'Here’s what we heard' : 'Tap "Speak again" and say your order')}
          </p>
          <p className="mt-1 text-sm text-muted">{transcript ? `“${transcript}”` : 'Try: “two live broilers, and rice for 5000”'}</p>
        </div>

        {!listening && transcript && heard.length === 0 && (
          <p className="rounded-xl bg-cream px-3 py-3 text-center text-sm">We couldn’t match anything. Say the full name, such as “live broiler” or “dry pepper”.</p>
        )}

        {heard.length > 0 && (
          <ul className="space-y-2">
            {heard.map((h) => (
              <li key={h.entry.id}>
                <label className="flex items-center gap-3 rounded-xl bg-cream px-3 py-2.5 text-sm">
                  <input
                    type="checkbox"
                    className="checkbox"
                    disabled={soldOut(h)}
                    checked={!skipped.includes(h.entry.id) && !soldOut(h)}
                    onChange={() => setSkipped((s) => (s.includes(h.entry.id) ? s.filter((x) => x !== h.entry.id) : [...s, h.entry.id]))}
                  />
                  <span className="flex-1">
                    <b>{h.qty} × {h.entry.name}</b>
                    <span className="block text-[12px] text-muted">
                      {soldOut(h) ? 'Out of stock' : h.entry.kind === 'cart' ? 'To Cart' : 'To Market List'}
                      {h.price ? ` · ${naira(h.price)} each` : ''}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button type="button" className="btn-outline" onClick={listen} disabled={listening}>Speak again</button>
          <button type="button" className="btn-green" onClick={confirm} disabled={listening || chosen.length === 0}>Add items</button>
        </div>
        <p className="mt-3 text-center text-[11.5px] text-muted">Your browser’s speech service turns your voice into text.</p>
      </dialog>
    </>
  );
}
