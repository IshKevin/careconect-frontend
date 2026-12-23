'use client';

import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/emergency';

/**
 * EM08: a plain tel: link. It uses the cached number (912 by default), so it works with no
 * connection to IsanoMed.
 */
export function CallEmergencyButton({ size = 'default', className }: { size?: 'sm' | 'default' | 'lg'; className?: string }) {
  const t = useT(text);
  const { number } = useEmergencyNumber();
  return (
    <Button asChild variant="destructive" size={size} className={className}>
      <a href={`tel:${number}`}>
        <Phone className="size-4" aria-hidden /> {t('callNumber', { number })}
      </a>
    </Button>
  );
}

/** Shown after a check-in or reading the rules flag as urgent or an emergency. */
export function EmergencyBanner({ advice, level }: { advice?: string | null; level: 'urgent' | 'emergency' }) {
  const t = useT(text);
  return (
    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
      <p className="font-semibold">{level === 'emergency' ? t('bannerEmergency') : t('bannerUrgent')}</p>
      {advice ? <p className="mt-1">{advice}</p> : null}
      <CallEmergencyButton className="mt-3 h-11" />
    </div>
  );
}
