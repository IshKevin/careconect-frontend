'use client';

import { ArrowRightLeft } from 'lucide-react';
import { Empty, ErrorState, Loading, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { when } from '@/components/clinical/shared';
import { referralTarget } from '@/components/clinical/ReferralsSection';
import { useMyReferrals } from '@/hooks/useClinical';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/careRecords';

// CL14: where the patient was referred, and whether it was accepted.

const STATUS_KEYS: Record<string, keyof typeof text.en> = {
  sent: 'refStatus_sent',
  accepted: 'refStatus_accepted',
  declined: 'refStatus_declined',
  completed: 'refStatus_completed',
  cancelled: 'refStatus_cancelled',
};

export default function MyReferralsPage() {
  const t = useT(text);
  const { data, isLoading, error, refetch } = useMyReferrals();
  return (
    <div className="space-y-6">
      <PageHeader title={t('refTitle')} description={t('refDescription')} />
      <Section title={t('refSection')}>
        {isLoading ? (
          <Loading rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <Empty icon={ArrowRightLeft}>{t('refEmpty')}</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.map((r) => (
              <li key={r.referralId} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={r.status} />
                  <span className="font-medium text-slate-900">{t('refTo', { target: referralTarget(r) })}</span>
                  <span className="text-xs text-muted-foreground">{t('refBy', { name: r.from.name ?? t('yourDoctor'), date: when(r.createdAt) })}</span>
                </div>
                <p className="text-slate-700">{r.reason}</p>
                <p className="text-xs text-muted-foreground">
                  {STATUS_KEYS[r.status] ? t(STATUS_KEYS[r.status]) : ''}
                  {r.responseNote && r.status !== 'declined' ? ` ${r.responseNote}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
