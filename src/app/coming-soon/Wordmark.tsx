import styles from './coming-soon.module.css';

// The area of the 1800x1800 wordmark image that holds each letter, left to right
const LETTERS = [
  '300,800 460,800 460,1030 300,1030', // Ñ
  '460,800 650,800 650,860 625,920 614,994 614,1030 460,1030', // K
  '650,800 790,800 790,1030 614,1030 614,994 625,920 650,860', // A
  '790,800 935,800 935,1030 790,1030', // U
  '935,800 1115,800 1115,1030 935,1030', // D
  '1115,800 1272,800 1272,1030 1115,1030', // U
  '1272,800 1453,800 1453,1030 1272,1030', // A
  '1453,800 1510,800 1510,1030 1453,1030', // .
];

// The two squares, repainted so their colour can be set in the stylesheet
const SQUARES = [
  { x: 415.5, y: 965.5 },
  { x: 791.5, y: 854.5 },
];

/* Each letter is its own slice of the image, so they can arrive one after another. */
export default function Wordmark() {
  return (
    <svg role="img" aria-label="Ñkaudua" viewBox="312 811 1192 205" className={styles.wordmark}>
      {LETTERS.map((points, i) => (
        <g key={points} className={styles.wordLetter} style={{ animationDelay: `${3 + i * 0.09}s` }}>
          <clipPath id={`letter-${i}`}>
            <polygon points={points} />
          </clipPath>
          <image href="/images/nkaudua-wordmark.png" width="1800" height="1800" clipPath={`url(#letter-${i})`} />
        </g>
      ))}
      {SQUARES.map(({ x, y }, i) => (
        <rect key={x} className={styles.square} style={{ animationDelay: `${3.9 + i * 0.15}s` }} x={x} y={y} width="36" height="38" />
      ))}
    </svg>
  );
}
