'use client';

import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { FlagBadge, when } from '@/components/pharmacy-lab/shared';
import { useMyLabOrders, useMyResultHistory } from '@/hooks/usePharmacyLab';
import type { LabOrderView } from '@/types/pharmacy-lab';

// LAB07: the patient's lab orders. Only released results are shown; nothing is called final
// until the laboratory has released it.

export default function MyLabResultsPage() {
  const orders = useMyLabOrders();
  const [historyCode, setHistoryCode] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Lab results" description="Tests your doctor ordered. A result appears here once the laboratory has checked and released it." />
      {orders.error ? <Notice tone="error">{errorText(orders.error)}</Notice> : null}
      {historyCode ? <History code={historyCode} onClose={() => setHistoryCode(null)} /> : null}
      {orders.isLoading ? (
        <Loading rows={3} />
      ) : !orders.data?.length ? (
        <Section title="Lab tests"><Empty icon={FlaskConical}>You have no lab tests.</Empty></Section>
      ) : (
        orders.data.map((o) => <OrderCard key={o.orderId} order={o} onHistory={setHistoryCode} />)
      )}
    </div>
  );
}

function OrderCard({ order: o, onHistory }: { order: LabOrderView; onHistory: (code: string) => void }) {
  return (
    <Section
      title={<span className="flex flex-wrap items-center gap-2">{o.laboratory.name} <StatusBadge value={o.status} />{o.priority === 'urgent' ? <span className="text-sm font-semibold text-rose-700">Urgent</span> : null}</span>}
      description={`Ordered ${when(o.createdAt)} by ${o.orderedBy.name ?? 'your doctor'}${o.laboratory.address ? ` · ${o.laboratory.address}` : ''}`}
      flush
    >
      {o.decisionReason && (o.status === 'rejected' || o.status === 'cancelled') ? <div className="p-4"><Notice tone="warning">Reason: {o.decisionReason}</Notice></div> : null}
      <DataTable>
        <thead><tr><th>Test</th><th>Result</th><th>Reference range</th><th>Flag</th><th>Method</th><th>Released</th><th><span className="sr-only">History</span></th></tr></thead>
        <tbody>
          {o.tests.map((t) => {
            const r = t.result?.status === 'released' ? t.result : null;
            return (
              <tr key={t.itemId}>
                <td><div className="font-medium text-slate-900">{t.name}</div><div className="font-mono text-xs text-muted-foreground">{t.code}</div></td>
                <td>
                  {r ? (
                    <>
                      <span className="font-medium">{r.value}{r.unit ? ` ${r.unit}` : ''}</span>
                      {t.corrected ? <span className="ml-2 rounded bg-amber-50 px-1.5 text-xs text-amber-800">corrected</span> : null}
                      {r.comment ? <div className="text-xs text-muted-foreground">{r.comment}</div> : null}
                      {t.corrected && r.correctionReason ? <div className="text-xs text-amber-800">Correction: {r.correctionReason}</div> : null}
                    </>
                  ) : <span className="text-muted-foreground">Not ready yet</span>}
                </td>
                <td>{r?.referenceRange ?? '—'}</td>
                <td>{r ? <FlagBadge flag={r.flag} /> : '—'}</td>
                <td className="text-xs">{r?.method ?? '—'}</td>
                <td className="whitespace-nowrap text-xs">{r ? <>{r.releasedBy?.name ?? 'Laboratory'}<div className="text-muted-foreground">{when(r.releasedAt)}</div></> : '—'}</td>
                <td className="text-right"><Button size="sm" variant="ghost" onClick={() => onHistory(t.code)}>Past results</Button></td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
    </Section>
  );
}

function History({ code, onClose }: { code: string; onClose: () => void }) {
  const h = useMyResultHistory(code);
  return (
    <Section title={`Past results: ${code}`} description="Released results for this test, newest first." action={<Button size="sm" variant="outline" onClick={onClose}>Close</Button>} flush>
      {h.isLoading ? <div className="p-5"><Loading /></div> : h.error ? <div className="p-5"><Notice tone="error">{errorText(h.error)}</Notice></div> : !h.data?.length ? (
        <Empty icon={FlaskConical}>No released results for this test yet.</Empty>
      ) : (
        <DataTable>
          <thead><tr><th>Released</th><th>Test</th><th>Result</th><th>Range</th><th>Flag</th><th>Laboratory</th></tr></thead>
          <tbody>
            {h.data.map((r) => (
              <tr key={`${r.orderId}-${r.version}`}>
                <td className="whitespace-nowrap">{when(r.releasedAt)}</td>
                <td>{r.testName}{r.version > 1 ? <span className="ml-2 rounded bg-amber-50 px-1.5 text-xs text-amber-800">corrected</span> : null}</td>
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
