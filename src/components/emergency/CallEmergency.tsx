'use client';

import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useEmergencyNumber } from '@/hooks/useEmergency';

/**
 * EM08: a plain tel: link. It uses the cached number (912 by default), so it works with no
 * connection to IsanoMed.
 */
export function CallEmergencyButton({ size = 'default', className }: { size?: 'sm' | 'default' | 'lg'; className?: string }) {
  const { number } = useEmergencyNumber();
  return (
    <Button asChild variant="destructive" size={size} className={className}>
      <a href={`tel:${number}`}>
        <Phone className="size-4" /> Call {number}
      </a>
    </Button>
  );
}

/** Shown after a check-in or reading the rules flag as urgent or an emergency. */
export function EmergencyBanner({ advice, level }: { advice?: string | null; level: 'urgent' | 'emergency' }) {
  return (
    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
      <p className="font-semibold">{level === 'emergency' ? 'This could be an emergency.' : 'This needs attention soon.'}</p>
      {advice ? <p className="mt-1">{advice}</p> : null}
      <CallEmergencyButton size="sm" className="mt-3" />
    </div>
  );
}
