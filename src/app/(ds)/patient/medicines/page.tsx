'use client';

import { InMobileApp } from '@/components/dashboard/InMobileApp';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecord';

// PD02–PD05 are in the mobile app; notices about them link here.
export default function MedicinesInAppPage() {
  const t = useT(text);
  return (
    <InMobileApp
      title={t('medicinesTitle')}
      description={t('medicinesDescription')}
      items={[t('medicinesItemReminders'), t('medicinesItemSideEffects'), t('medicinesItemRefills')]}
      related={[
        { href: '/patient/prescriptions', label: t('linkPrescriptions') },
        { href: '/patient/medications', label: t('linkMedicinesList') },
      ]}
    />
  );
}
