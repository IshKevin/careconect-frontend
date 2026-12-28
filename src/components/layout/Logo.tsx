import Link from 'next/link';
import { useId } from 'react';
import { cn } from '@/lib/utils';
import { P_BLOCK, P_CROSS, P_SWOOSH, P_WORDMARK, P_WORDMARK_LOCKUP, VB_LOCKUP, VB_LOGO, VB_MARK } from './brandPaths';

// The official IsanoMed logo (isanomed-infra/brand), drawn from its own paths. One-colour knock-out:
// the white parts of the original take the current text colour and the teal parts are transparent, so
// it is brand teal (#048679) on light surfaces and white in dark mode or on teal (text-brand-logo; tone="white" is always #ffffff, also in dark mode where text-white is remapped).
// Same file in every web portal.

type Variant = 'mark' | 'logo' | 'lockup';
const VIEW: Record<Variant, string> = { mark: VB_MARK, logo: VB_LOGO, lockup: VB_LOCKUP };
const WORDMARK: Record<Variant, string | null> = { mark: null, logo: P_WORDMARK, lockup: P_WORDMARK_LOCKUP };

/** The logo as an inline SVG. `height` in px; the width follows the logo's proportions. */
export function BrandSvg({
  variant = 'lockup',
  height = 32,
  className,
  decorative = false,
}: {
  variant?: Variant;
  height?: number;
  className?: string;
  /** True when a visible "IsanoMed" text is next to it. */
  decorative?: boolean;
}) {
  const id = `brand${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [x, y, w, h] = VIEW[variant].split(' ').map(Number);
  const wordmark = WORDMARK[variant];
  // The original 0.5 outline vanishes in small sizes; below 64 px it is drawn heavier (same shapes).
  const strokeWidth = height < 64 ? (variant === 'logo' ? 0.9 : 1.25) : 0.5;
  const line = { strokeWidth, strokeMiterlimit: 10 };
  return (
    <svg
      viewBox={VIEW[variant]}
      width={Math.round((height * w) / h)}
      height={height}
      className={cn('shrink-0 text-brand-logo', className)}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'IsanoMed' })}
    >
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
          <rect x={x} y={y} width={w} height={h} fill="#000" />
          <path d={P_CROSS} fill="#000" stroke="#fff" {...line} />
          <path d={P_BLOCK} fill="#fff" stroke="#000" {...line} />
          <path d={P_SWOOSH} fill="#000" stroke="#fff" {...line} />
          {wordmark ? <path d={wordmark} fill="#fff" /> : null}
        </mask>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}

/** The mark on a brand-teal tile (avatars, compact places). Decorative. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500 shadow-sm', className)} aria-hidden>
      <BrandSvg variant="mark" height={28} className="text-[#ffffff]" decorative />
    </span>
  );
}

/**
 * The logo as a link. variant 'lockup' (mark + wordmark side by side) for headers and sidebars;
 * 'logo' (the owner's composition, wordmark inside the swoosh) for sign-in and other large places.
 */
export function Logo({
  href = '/',
  className,
  subtitle,
  variant = 'lockup',
  height,
  tone,
}: {
  href?: string;
  className?: string;
  subtitle?: string;
  variant?: 'lockup' | 'logo';
  height?: number;
  /** 'white' on teal or photo panels; default follows the theme (teal in light, white in dark). */
  tone?: 'white';
}) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}>
      <span className="flex flex-col gap-0.5 leading-tight">
        <BrandSvg variant={variant} height={height ?? (variant === 'logo' ? 72 : subtitle ? 30 : 36)} className={tone === 'white' ? 'text-[#ffffff]' : undefined} />
        {subtitle ? <span className={cn('text-xs', tone === 'white' ? 'text-[#ffffff]/85' : 'text-muted-foreground')}>{subtitle}</span> : null}
      </span>
    </Link>
  );
}
