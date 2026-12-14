import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import Link from 'next/link';
import ApplyForm from './ApplyForm';
import styles from './apply.module.css';

const montserrat = Montserrat({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = { title: { absolute: 'Become an Agent | Ñkaudua' } };

export default function ApplyPage() {
  return (
    <main className={`${montserrat.className} ${styles.screen}`}>
      <Link href="/coming-soon" className={styles.back}>← Back</Link>
      <h1>Become an agent</h1>
      <p>Help people in Uyo with their market runs. Tell us about yourself.</p>
      <ApplyForm />
    </main>
  );
}
