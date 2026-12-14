import styles from './coming-soon.module.css';

/* The brand logo, redrawn as vectors so it can animate: the customer pops in,
   a line travels up and over to the store, then the store pops in. */
export default function AnimatedLogo() {
  return (
    <svg aria-hidden viewBox="530 600 776 564" className={styles.logo}>
      <defs>
        {/* Thick strokes along the centre of each half; drawing them uncovers the logo */}
        <mask id="reveal-n" maskUnits="userSpaceOnUse" x="530" y="580" width="776" height="600">
          <path className={styles.drawN} pathLength={1} d="M626 975V808C626 710 680 654 771 654S916 710 916 808V932" />
        </mask>
        <mask id="reveal-u" maskUnits="userSpaceOnUse" x="530" y="580" width="776" height="600">
          <path className={styles.drawU} pathLength={1} d="M918 934V946C918 1044 972 1101 1062 1101S1207 1044 1207 946V845" />
        </mask>
      </defs>

      <path
        mask="url(#reveal-n)"
        d="M576 958L577 808C577 686 652 612 771 612S965 686 965 808L964.5 923.5H867.5V808C867.5 733 832 696 772 696S677 733 677 808L676 958Z"
      />
      <path
        mask="url(#reveal-u)"
        d="M869 942.5H966.5C966.5 1022 1002 1059 1062 1059S1157 1022 1157 946L1158 858H1258L1257 946C1257 1069 1182 1143 1062 1143S869 1069 869 946Z"
      />

      <g className={styles.customer}>
        <circle cx="620.5" cy="1073.5" r="78.5" />
        <g className={styles.purpleFill}>
          <circle cx="620.5" cy="1044.5" r="26" />
          <path d="M579 1111C579 1095 591 1083 607 1083H634C650 1083 662 1095 662 1111Q662 1116 659 1118C649 1127 636 1131.5 620.5 1131.5S592 1127 582 1118Q579 1116 579 1111Z" />
        </g>
      </g>

      <g className={styles.store}>
        <circle cx="1207.5" cy="750.5" r="86.5" />
        <g className={styles.purpleFill} transform="translate(1121 664) scale(0.25)">
          {/* awning */}
          <path d="M198 132H250L227 225H148ZM270 132H323V225H245ZM337 132H394L416 225H337ZM410 132H467L515 225H431Z" />
          <path d="M144 240H226C222 286 148 286 144 240ZM242 240H322C318 286 246 286 242 240ZM339 240H420C416 286 343 286 339 240ZM436 240H517C512 286 440 286 436 240Z" />
          {/* shop front and doors */}
          <path d="M176 288Q197 290 211 276Q245 300 282 281Q325 305 372 281Q408 302 448 279Q465 291 487 289V340C430 325 340 370 332 462H176ZM218 322V462H303V322ZM349 322V385C375 358 410 340 446 340V322Z" fillRule="evenodd" />
          <path d="M140 476H332Q333 494 343 512H140Z" />
          {/* cart badge */}
          <circle cx="446" cy="450" r="104" />
          <g className={styles.cart}>
            <path d="M380 401H403L421 480H497" />
            <path className={styles.cartBody} d="M410 418H512L499 474H423Z" />
            <circle cx="427" cy="506" r="5" />
            <circle cx="489" cy="506" r="5" />
          </g>
        </g>
      </g>
    </svg>
  );
}
