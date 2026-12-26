'use client';

import Link from 'next/link';
import { ChevronRight, Smartphone } from 'lucide-react';
import { IsanoAvatar } from '@/components/patient/IsanoAvatar';
import { useMyTreatmentRequests } from '@/hooks/useIsano';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/isano';

const OPEN = ['pending', 'in_review', 'waiting_for_patient'];

/** "Talk to Isano" on the patient home: what Isano is, that it lives in the app, and open requests. */
export function IsanoCard() {
  const t = useT(text);
  const { data } = useMyTreatmentRequests();
  const open = (data ?? []).filter((r) => OPEN.includes(r.status));
  const waitingForMe = open.filter((r) => r.status === 'waiting_for_patient').length;
  return (
    <Link
      href="/patient/isano"
      className="group flex flex-col gap-4 rounded-3xl border border-brand-200/70 bg-gradient-to-br from-brand-50 via-card to-emerald-50 p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center"
    >
      <IsanoAvatar className="size-14" />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold text-foreground">{t('cardTitle')}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{t('cardText')}</p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand-800">
          <Smartphone className="size-3.5" aria-hidden /> {t('cardInApp')}
        </p>
        {waitingForMe ? (
          <p className="mt-2 text-sm font-semibold text-violet-800">{t('cardWaitingForYou', { count: waitingForMe })}</p>
        ) : open.length ? (
          <p className="mt-2 text-sm font-medium text-amber-800">{t('cardOpen', { count: open.length })}</p>
        ) : null}
      </div>
      <span className="inline-flex items-center gap-1 self-start text-sm font-semibold text-brand-700 sm:self-center">
        {t('cardAction')} <ChevronRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}
