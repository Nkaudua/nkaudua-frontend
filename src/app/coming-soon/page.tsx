import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import Link from 'next/link';
import AnimatedLogo from './AnimatedLogo';
import Countdown from './Countdown';
import Wordmark from './Wordmark';
import styles from './coming-soon.module.css';

const montserrat = Montserrat({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = { title: { absolute: 'Coming Soon | Ñkaudua' } };

// Change this to the real launch moment. +01:00 is Nigerian time (WAT).
const LAUNCH_DATE = '2027-01-01T00:00:00+01:00';

const TAGLINE = ['Your market runs are', 'about to get easier', 'in Uyo.'];

export default function ComingSoonPage() {
  let letter = 0;

  return (
    <main className={`${montserrat.className} ${styles.screen}`}>
      <div aria-hidden className={styles.glow} />

      <div className={styles.brand}>
        <AnimatedLogo />
        <h1>
          <Wordmark />
        </h1>
      </div>

      <p className={styles.tagline} aria-label={TAGLINE.join(' ')}>
        {TAGLINE.map((line) => (
          <span key={line} aria-hidden>
            {[...line].map((char, i) => (
              <span key={i} className={styles.letter} style={{ animationDelay: `${4.2 + letter++ * 0.04}s` }}>
                {char}
              </span>
            ))}
          </span>
        ))}
      </p>

      <div className={styles.footer}>
        <Countdown target={LAUNCH_DATE} />
        <Link href="/coming-soon/apply" className={styles.button}>
          Apply to become an agent
        </Link>
      </div>
    </main>
  );
}
