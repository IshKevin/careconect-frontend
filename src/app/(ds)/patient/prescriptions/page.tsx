'use client';

import { Pill } from 'lucide-react';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { day, when } from '@/components/clinical/shared';
import { itemLine } from '@/components/clinical/PrescriptionsSection';
import { useMyPrescriptions } from '@/hooks/useClinical';
import { SendToPharmacy } from '@/components/pharmacy-lab/SendToPharmacy';
import { useI18n, useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/prescriptions';

// CL12/CL13: the patient's signed (and cancelled) prescriptions. A pharmacy checks the code to
// confirm the prescription is genuine. Medicine names, doses and the doctor's instructions are
// shown as the doctor wrote them.

export default function MyPrescriptionsPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data, isLoading, error, refetch } = useMyPrescriptions();
  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />
      {isLoading ? (
        <Loading rows={3} />
      ) : error ? (
        <Section title={t('title')}><ErrorState error={error} onRetry={() => refetch()} /></Section>
      ) : !data?.length ? (
        <Section title={t('title')}><Empty icon={Pill}>{t('empty')}</Empty></Section>
      ) : (
        <>
          {lang !== 'en' ? <p className="text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
          {data.map((p) => {
            const expired = p.status === 'signed' && p.validUntil && new Date(p.validUntil).getTime() < Date.now();
            return (
              <Section
                key={p.prescriptionId}
                title={<span className="flex flex-wrap items-center gap-2">{t('from', { name: p.prescriber.name ?? t('yourDoctor') })} <StatusBadge value={expired ? 'expired' : p.status} /></span>}
                description={p.validUntil ? t('signedValid', { date: when(p.signedAt), until: day(p.validUntil) }) : t('signedOn', { date: when(p.signedAt) })}
              >
                <div className="space-y-3 text-sm">
                  {p.status === 'cancelled' ? <Notice tone="warning">{t('cancelledNotice', { date: when(p.cancelledAt), reason: p.cancelReason })}</Notice> : null}
                  {p.integrity === 'tampered' ? <Notice tone="error">{t('tampered')}</Notice> : null}
                  <ul className="list-disc space-y-1 pl-5">
                    {p.items.map((i, k) => (
                      <li key={k}>
                        {itemLine(i)}
                        {i.instructions ? <span className="block text-muted-foreground">{i.instructions}</span> : null}
                      </li>
                    ))}
                  </ul>
                  {p.notes ? <p className="text-slate-700">{p.notes}</p> : null}
                  {p.verificationCode && p.status === 'signed' && !expired ? (
                    <p className="flex flex-wrap items-center gap-2">
                      {t('codeLabel')} <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-base font-semibold tracking-widest">{p.verificationCode}</span>
                    </p>
                  ) : null}
                  {p.status === 'signed' && !expired && p.integrity !== 'tampered' ? <SendToPharmacy prescriptionId={p.prescriptionId} /> : null}
                </div>
              </Section>
            );
          })}
        </>
      )}
    </div>
  );
}
