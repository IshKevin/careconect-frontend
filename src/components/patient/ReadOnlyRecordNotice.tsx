'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/myFile';

// ACC-6: the patient's history, allergies and medicines are recorded by the doctor during a consultation.
// The patient sees them here and tells the doctor (or asks for a correction) when something is wrong.
export function ReadOnlyRecordNotice({ showLink = true }: { showLink?: boolean }) {
  const tc = useT(common);
  const t = useT(text);
  return (
    <div className="flex gap-3 rounded-2xl border border-brand-200 bg-brand-50/60 px-4 py-3 text-sm text-brand-900 dark:border-brand-900 dark:bg-brand-950/30 dark:text-brand-100" role="status">
      <Lock className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
      <p>
        {tc('errorRecordReadOnly')}
        {showLink ? <>{' '}<Link href="/patient/file" className="font-medium underline underline-offset-2">{t('openMyFile')}</Link></> : null}
      </p>
    </div>
  );
}
