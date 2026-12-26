import { cn } from '@/lib/utils';

/** Isano's own round avatar: a soft teal face made of simple shapes. Decorative. */
export function IsanoAvatar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-10 shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="isano-av-web" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="19" fill="url(#isano-av-web)" />
      <ellipse cx="20" cy="21.5" rx="12.5" ry="10.5" fill="#ffffff" opacity="0.95" />
      <circle cx="15.5" cy="20.5" r="1.9" fill="#0f3d3a" />
      <circle cx="24.5" cy="20.5" r="1.9" fill="#0f3d3a" />
      <path d="M16.5 25.2 q3.5 2.6 7 0" stroke="#0f3d3a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
