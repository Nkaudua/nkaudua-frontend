'use client';

import { useEffect, useState } from 'react';
import styles from './coming-soon.module.css';

const UNITS = [
  { label: 'Days', ms: 86_400_000, wrap: Infinity },
  { label: 'Hours', ms: 3_600_000, wrap: 24 },
  { label: 'Minutes', ms: 60_000, wrap: 60 },
  { label: 'Seconds', ms: 1_000, wrap: 60 },
];

export default function Countdown({ target }: { target: string }) {
  // null until mounted, so the server and browser render the same first frame
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Date.parse(target) - Date.now()));
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [target]);

  if (left === 0) return <p className={styles.live}>We&apos;re live!</p>;

  return (
    <div role="timer" aria-label="Time until launch" className={styles.countdown}>
      {UNITS.map(({ label, ms, wrap }) => (
        <div key={label}>
          <strong>{left === null ? '--' : String(Math.floor(left / ms) % wrap).padStart(2, '0')}</strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}
