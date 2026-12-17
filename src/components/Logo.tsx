import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  tagline?: string | false;
  size?: 'md' | 'lg';
  light?: boolean;
}

export default function Logo({ tagline = false, size = 'md', light = false }: LogoProps) {
  const lg = size === 'lg';
  return (
    <Link href="/" aria-label="Ñkaudua home" className="inline-flex flex-none flex-col gap-1">
      <Image
        src={light ? '/images/nkaudua-wordmark-white.png' : '/images/nkaudua-logo.png'}
        alt="Ñkaudua"
        width={light ? 1182 : 1447}
        height={light ? 195 : 227}
        className={lg ? 'h-auto w-[230px]' : 'h-auto w-[185px] max-[900px]:w-[150px]'}
        priority
      />
      {tagline && <small className={light ? 'text-[10.5px] font-semibold text-white/80' : 'text-[10.5px] font-semibold text-brand-600'}>{tagline}</small>}
    </Link>
  );
}
