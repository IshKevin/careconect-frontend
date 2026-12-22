'use client';

import { useState } from 'react';
import { useFeatures } from '@/hooks/usePlatform';
import { FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText, formatRwf } from '@/components/dashboard/common';
import { ReasonAction } from '@/components/clinical/shared';
import { FIELD, FlagBadge, fail, run, when } from '@/components/pharmacy-lab/shared';
import { useLabDirectory, usePatientLabOrders, usePLMutation } from '@/hooks/usePharmacyLab';
import { useQuery } from '@tanstack/react-query';
import * as PL from '@/lib/api/pharmacy-lab';
import type { LabOrderInput, LabPriority } from '@/types/pharmacy-lab';

const SELECT = 'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm';

/** LAB01/LAB07: a doctor orders lab tests for a patient and reads the released results. */
export default function LabOrdersSection({ patientUserId, canOrder }: { patientUserId: string; canOrder: boolean }) {
  const orders = usePatientLabOrders(patientUserId);
  const cancel = usePLMutation(({ orderId, reason }: { orderId: string; reason: string }) => PL.cancelLabOrder(orderId, reason));
  const [ordering, setOrdering] = useState(false);
  const labOn = useFeatures().isOn('lab_ordering');
  const [historyCode, setHistoryCode] = useState<string | null>(null);

  return (
    <Section
      title="Lab tests"
      description="Only results the laboratory has released are shown."
      action={canOrder && labOn && !ordering ? <Button size="sm" onClick={() => setOrdering(true)}>Order lab tests</Button> : canOrder && !labOn ? <span className="text-xs text-muted-foreground">Ordering lab tests is paused at the moment.</span> : undefined}
    >
      <div className="space-y-4">
        {ordering && labOn ? <OrderForm patientUserId={patientUserId} onDone={() => setOrdering(false)} /> : null}
        {historyCode ? <History patientUserId={patientUserId} code={historyCode} onClose={() => setHistoryCode(null)} /> : null}
        {orders.isLoading ? <Loading /> : orders.error ? <Notice tone="error">{errorText(orders.error)}</Notice> : !orders.data?.length ? (
          <Empty icon={FlaskConical}>No lab tests ordered.</Empty>
        ) : (
          orders.data.map((o) => (
            <div key={o.orderId} className="rounded-lg border border-slate-200">
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-2 text-sm">
                <span className="font-medium">{o.laboratory.name}</span>
                <StatusBadge value={o.status} />
                {o.priority === 'urgent' ? <span className="font-semibold text-rose-700">Urgent</span> : null}
                <span className="text-muted-foreground">ordered {when(o.createdAt)} by {o.orderedBy.name ?? 'a doctor'}</span>
                {o.decisionReason ? <span className="text-amber-800">· {o.decisionReason}</span> : null}
                {canOrder && (o.status === 'sent' || o.status === 'accepted') ? (
                  <span className="ml-auto"><ReasonAction label="Cancel" prompt="Reason" variant="ghost" onSubmit={(reason) => run(cancel.mutateAsync({ orderId: o.orderId, reason }), 'Lab order cancelled')} /></span>
                ) : null}
              </div>
              <DataTable>
                <thead><tr><th>Test</th><th>Result</th><th>Range</th><th>Flag</th><th>Released</th><th><span className="sr-only">History</span></th></tr></thead>
                <tbody>
                  {o.tests.map((t) => {
                    const r = t.result?.status === 'released' ? t.result : null;
                    return (
                      <tr key={t.itemId}>
                        <td>{t.name} <span className="font-mono text-xs text-muted-foreground">{t.code}</span></td>
                        <td>{r ? <><span className="font-medium">{r.value}{r.unit ? ` ${r.unit}` : ''}</span>{t.corrected ? <span className="ml-2 rounded bg-amber-50 px-1.5 text-xs text-amber-800">corrected</span> : null}{r.comment ? <div className="text-xs text-muted-foreground">{r.comment}</div> : null}</> : <span className="text-muted-foreground">Not released</span>}</td>
                        <td>{r?.referenceRange ?? '—'}</td>
                        <td>{r ? <FlagBadge flag={r.flag} /> : '—'}</td>
                        <td className="whitespace-nowrap text-xs">{r ? <>{r.releasedBy?.name ?? '—'} · {when(r.releasedAt)}<div className="text-muted-foreground">{r.method}</div></> : '—'}</td>
                        <td className="text-right"><Button size="sm" variant="ghost" onClick={() => setHistoryCode(t.code)}>Trend</Button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </DataTable>
            </div>
          ))
        )}
      </div>
    </Section>
  );
}

function OrderForm({ patientUserId, onDone }: { patientUserId: string; onDone: () => void }) {
  const [district, setDistrict] = useState('');
  const directory = useLabDirectory({ district: district.trim() || undefined });
  const [facilityId, setFacilityId] = useState('');
  const [testIds, setTestIds] = useState<string[]>([]);
  const [priority, setPriority] = useState<LabPriority>('routine');
  const [note, setNote] = useState('');
  const order = usePLMutation((body: LabOrderInput) => PL.orderLabTests(body));
  const lab = directory.data?.find((l) => l.facilityId === facilityId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityId || !testIds.length) return fail('Choose a laboratory and at least one test.');
    const r = await run(order.mutateAsync({ patientUserId, facilityId, testIds, priority, clinicalNote: note.trim() || undefined }), 'Lab tests ordered');
    if (r) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1"><span className="font-medium">District (optional)</span><Input value={district} onChange={(e) => setDistrict(e.target.value)} /></label>
        <label className="space-y-1 sm:col-span-2">
          <span className="font-medium">Laboratory</span>
          <select className={SELECT} value={facilityId} onChange={(e) => { setFacilityId(e.target.value); setTestIds([]); }}>
            <option value="">{directory.isLoading ? 'Loading…' : directory.data?.length ? 'Choose a laboratory' : 'No laboratory found'}</option>
            {directory.data?.map((l) => <option key={l.facilityId} value={l.facilityId}>{l.name}{l.district ? ` · ${l.district}` : ''}</option>)}
          </select>
        </label>
      </div>
      {lab ? (
        lab.tests.length ? (
          <fieldset className="space-y-1">
            <legend className="font-medium">Tests</legend>
            {lab.tests.map((t) => (
              <label key={t.testId} className="flex items-center gap-2">
                <input type="checkbox" checked={testIds.includes(t.testId)} onChange={(e) => setTestIds((s) => (e.target.checked ? [...s, t.testId] : s.filter((x) => x !== t.testId)))} />
                {t.name} <span className="font-mono text-xs text-muted-foreground">{t.code}</span>
                <span className="text-muted-foreground">· {t.specimenType}{t.turnaroundHours ? ` · ${t.turnaroundHours} h` : ''} · {formatRwf(t.price)}</span>
              </label>
            ))}
          </fieldset>
        ) : <p className="text-muted-foreground">This laboratory has no approved tests.</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1">
          <span className="font-medium">Priority</span>
          <select className={SELECT} value={priority} onChange={(e) => setPriority(e.target.value as LabPriority)}>
            <option value="routine">Routine</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>
        <label className="space-y-1 sm:col-span-2"><span className="font-medium">Note for the laboratory (optional)</span><textarea className={`${FIELD} min-h-10`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} /></label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={order.isPending}>Send order</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}

function History({ patientUserId, code, onClose }: { patientUserId: string; code: string; onClose: () => void }) {
  const h = useQuery({ queryKey: ['pl', 'patient-history', patientUserId, code], queryFn: () => PL.patientResultHistory(patientUserId, code) });
  return (
    <div className="rounded-lg border border-slate-200 p-3 text-sm">
      <div className="mb-2 flex items-center justify-between"><span className="font-medium">Released {code} results</span><Button size="sm" variant="ghost" onClick={onClose}>Close</Button></div>
      {h.isLoading ? <Loading /> : h.error ? <Notice tone="error">{errorText(h.error)}</Notice> : !h.data?.length ? <p className="text-muted-foreground">None released yet.</p> : (
        <ul className="space-y-1">
          {h.data.map((r) => (
            <li key={`${r.orderId}-${r.version}`} className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground">{when(r.releasedAt)}</span>
              <span className="font-medium">{r.value}{r.unit ? ` ${r.unit}` : ''}</span>
              <FlagBadge flag={r.flag} />
              {r.referenceRange ? <span className="text-muted-foreground">range {r.referenceRange}</span> : null}
              {r.version > 1 ? <span className="rounded bg-amber-50 px-1.5 text-xs text-amber-800">corrected</span> : null}
              <span className="text-muted-foreground">· {r.laboratory}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
