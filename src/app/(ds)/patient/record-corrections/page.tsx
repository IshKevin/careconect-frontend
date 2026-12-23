'use client';

import { InMobileApp } from '@/components/dashboard/InMobileApp';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecord';

// PA10 is in the mobile app; notices about a correction decision link here.
export default function RecordCorrectionsInAppPage() {
  const t = useT(text);
  return (
    <InMobileApp
      title={t('correctionsTitle')}
      description={t('correctionsDescription')}
      items={[t('correctionsItemAsk'), t('correctionsItemDecision')]}
      related={[{ href: '/patient/timeline', label: t('linkTimeline') }]}
    />
  );
}
