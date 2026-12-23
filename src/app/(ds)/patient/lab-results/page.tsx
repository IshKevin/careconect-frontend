'use client';

import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { FlagBadge, when } from '@/components/pharmacy-lab/shared';
import { useMyLabOrders, useMyResultHistory } from '@/hooks/usePharmacyLab';
import type { LabOrderView } from '@/types/pharmacy-lab';
import { useI18n, useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/labResults';

// LAB07: the patient's lab orders. Only released results are shown; nothing is called final
// until the laboratory has released it. Test names, values and comments are shown as written.

export default function MyLabResultsPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const orders = useMyLabOrders();
  const [historyCode, setHistoryCode] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />
      {historyCode ? <History code={historyCode} onClose={() => setHistoryCode(null)} /> : null}
      {orders.isLoading ? (
        <Loading rows={3} />
      ) : orders.error ? (
        <Section title={t('testsTitle')}><ErrorState error={orders.error} onRetry={() => orders.refetch()} /></Section>
      ) : !orders.data?.length ? (
        <Section title={t('testsTitle')}><Empty icon={FlaskConical}>{t('empty')}</Empty></Section>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {t('askDoctor')}
            {lang !== 'en' ? <span className="mt-1 block text-xs">{tc('onlyInEnglish')}</span> : null}
          </p>
          {orders.data.map((o) => <OrderCard key={o.orderId} order={o} onHistory={setHistoryCode} />)}
        </>
      )}
    </div>
  );
}

function OrderCard({ order: o, onHistory }: { order: LabOrderView; onHistory: (code: string) => void }) {
  const t = useT(text);
  const by = o.orderedBy.name ?? t('yourDoctor');
  return (
    <Section
      title={<span className="flex flex-wrap items-center gap-2">{o.laboratory.name} <StatusBadge value={o.status} />{o.priority === 'urgent' ? <span className="text-sm font-semibold text-rose-700">{t('urgent')}</span> : null}</span>}
      description={o.laboratory.address ? t('orderedByAt', { date: when(o.createdAt), name: by, address: o.laboratory.address }) : t('orderedBy', { date: when(o.createdAt), name: by })}
      flush
    >
      {o.decisionReason && (o.status === 'rejected' || o.status === 'cancelled') ? <div className="p-4"><Notice tone="warning">{t('reason', { reason: o.decisionReason })}</Notice></div> : null}
      <DataTable>
        <thead><tr><th>{t('colTest')}</th><th>{t('colResult')}</th><th>{t('colRange')}</th><th>{t('colFlag')}</th><th>{t('colMethod')}</th><th>{t('colReleased')}</th><th><span className="sr-only">{t('colHistory')}</span></th></tr></thead>
        <tbody>
          {o.tests.map((test) => {
            const r = test.result?.status === 'released' ? test.result : null;
            return (
              <tr key={test.itemId}>
                <td><div className="font-medium text-slate-900">{test.name}</div><div className="font-mono text-xs text-muted-foreground">{test.code}</div></td>
                <td>
                  {r ? (
                    <>
                      <span className="font-medium">{r.value}{r.unit ? ` ${r.unit}` : ''}</span>
                      {test.corrected ? <span className="ml-2 rounded bg-amber-50 px-1.5 text-xs text-amber-800">{t('corrected')}</span> : null}
                      {r.comment ? <div className="text-xs text-muted-foreground">{r.comment}</div> : null}
                      {test.corrected && r.correctionReason ? <div className="text-xs text-amber-800">{t('correction', { reason: r.correctionReason })}</div> : null}
                    </>
                  ) : <span className="text-muted-foreground">{t('notReady')}</span>}
                </td>
                <td>{r?.referenceRange ?? '—'}</td>
                <td>{r ? <FlagBadge flag={r.flag} /> : '—'}</td>
                <td className="text-xs">{r?.method ?? '—'}</td>
                <td className="whitespace-nowrap text-xs">{r ? <>{r.releasedBy?.name ?? t('laboratory')}<div className="text-muted-foreground">{when(r.releasedAt)}</div></> : '—'}</td>
                <td className="text-right">
                  <Button variant="ghost" className="h-11" onClick={() => onHistory(test.code)} aria-label={t('pastResultsFor', { test: test.name })}>
                    {t('pastResults')}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
    </Section>
  );
}

function History({ code, onClose }: { code: string; onClose: () => void }) {
  const t = useT(text);
  const tc = useT(common);
  const h = useMyResultHistory(code);
  return (
    <Section
      title={t('pastResultsTitle', { code })}
      description={t('historyDescription')}
      action={<Button variant="outline" className="h-11" onClick={onClose}>{tc('close')}</Button>}
      flush
    >
      {h.isLoading ? <div className="p-5"><Loading /></div> : h.error ? <ErrorState error={h.error} onRetry={() => h.refetch()} /> : !h.data?.length ? (
        <Empty icon={FlaskConical}>{t('historyEmpty')}</Empty>
      ) : (
        <DataTable>
          <thead><tr><th>{t('colReleased')}</th><th>{t('colTest')}</th><th>{t('colResult')}</th><th>{t('colRangeShort')}</th><th>{t('colFlag')}</th><th>{t('laboratory')}</th></tr></thead>
          <tbody>
            {h.data.map((r) => (
              <tr key={`${r.orderId}-${r.version}`}>
                <td className="whitespace-nowrap">{when(r.releasedAt)}</td>
                <td>{r.testName}{r.version > 1 ? <span className="ml-2 rounded bg-amber-50 px-1.5 text-xs text-amber-800">{t('corrected')}</span> : null}</td>
                <td className="font-medium">{r.value}{r.unit ? ` ${r.unit}` : ''}</td>
                <td>{r.referenceRange ?? '—'}</td>
                <td><FlagBadge flag={r.flag} /></td>
                <td>{r.laboratory}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </Section>
  );
}
