'use client';

import { BadgeCheck } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecord';

// PA02: where a record item came from and whether a clinician has checked it.
export default function RecordSource({ item }: { item: object }) {
  const t = useT(text);
  const { source, verificationStatus } = item as { source?: string; verificationStatus?: string };
  if (verificationStatus === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
        <BadgeCheck className="size-3.5" aria-hidden /> {t('checkedByClinician')}
      </span>
    );
  }
  return (
    <span className="text-xs text-muted-foreground">
      {source === 'clinician' ? t('addedByClinicianUnchecked') : t('addedByYouUnchecked')}
    </span>
  );
}
