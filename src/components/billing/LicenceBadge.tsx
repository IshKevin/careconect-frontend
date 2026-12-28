'use client';

import { BadgeCheck } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/billing';

// DOC-4: the public "licensed" badge. The search only lists doctors whose practising licence is approved
// and in date, so there is no "unlicensed" state to show here.
export function LicenceBadge({ licence }: { licence?: { status: string; number: string; validTo?: string | null } | null }) {
  const t = useT(text);
  if (!licence || licence.status !== 'licensed') return null;
  return (
    <span
      className="inline-flex w-fit self-start items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300"
      title={t('licensedTitle', { number: licence.number })}
    >
      <BadgeCheck className="size-3.5" aria-hidden /> {t('licensed', { number: licence.number })}
    </span>
  );
}
