'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { LABEL, SELECT, useWorkspace } from '@/components/facility/ops/shared';
import { ReasonAction } from '@/components/clinical/shared';
import { FIELD, FlagBadge, fail, run, when, words } from '@/components/pharmacy-lab/shared';
import { useLabOrder, usePLMutation } from '@/hooks/usePharmacyLab';
import { useAuth } from '@/lib/api/auth';
import * as PL from '@/lib/api/pharmacy-lab';
import { RESULT_FLAGS, type LabOrderDetail, type ResultFlag, type ResultInput, type SampleAction, type SampleStatus } from '@/types/pharmacy-lab';

// LAB03–LAB06: one lab order. Results are versions that are never edited. A preliminary result is
// released by a second licensed person; only released results reach the patient and the doctor.

const NEXT_STEP: Partial<Record<SampleStatus, { action: SampleAction; label: string }>> = {
  collected: { action: 'receive', label: 'Received in lab' },
  received: { action: 'process', label: 'Start processing' },
  processing: { action: 'done', label: 'Processing done' },
};

export default function LabOrderPage() {
  const { facilityId, role } = useWorkspace();
  const { orderId } = useParams<{ orderId: string }>();
  const order = useLabOrder(facilityId, orderId);
  const accept = usePLMutation(() => PL.acceptLabOrder(facilityId, orderId));
  const reject = usePLMutation((reason: string) => PL.rejectLabOrder(facilityId, orderId, reason));
  const collect = usePLMutation((body: { specimenType: string; note?: string }) => PL.collectSample(facilityId, orderId, body));
  const move = usePLMutation(({ sampleId, action, note }: { sampleId: string; action: SampleAction; note?: string }) => PL.moveSample(facilityId, sampleId, action, note));
  const [specimen, setSpecimen] = useState('');
  const [sampleNote, setSampleNote] = useState('');

  if (order.isLoading) return <Loading />;
  if (order.error || !order.data) return <Notice tone="error">{errorText(order.error, 'This order could not be opened.')}</Notice>;
  const o = order.data;
  const canEnterResults = role === 'lab_technician' || role === 'facility_admin';
  const specimens = [...new Set(o.tests.map((t) => t.specimenType))];
  const working = o.status === 'accepted' || o.status === 'in_progress';
  const closed = ['cancelled', 'rejected', 'completed'].includes(o.status);

  const takeSample = async (e: React.FormEvent) => {
    e.preventDefault();
    const type = specimen || specimens[0];
    if (!type) return fail('Choose a specimen type.');
    const r = await run(collect.mutateAsync({ specimenType: type, note: sampleNote.trim() || undefined }), 'Sample recorded. Label it with its code.');
    if (r) setSampleNote('');
  };

  return (
    <div className="space-y-6">
      <Link href={`/facility/${facilityId}/lab-orders`} className="text-xs text-muted-foreground hover:underline">← All lab orders</Link>

      <Section
        title={<span className="flex flex-wrap items-center gap-2">{o.patient.name || 'Patient'} <StatusBadge value={o.status} />{o.priority === 'urgent' ? <span className="text-sm font-semibold text-rose-700">Urgent</span> : null}</span>}
        description={`Ordered ${when(o.createdAt)} by ${o.orderedBy.name ?? 'a doctor'}`}
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Date of birth</dt><dd>{o.patient.dateOfBirth ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Sex</dt><dd className="capitalize">{o.patient.gender ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Tests</dt><dd>{o.tests.map((t) => `${t.name} (${t.specimenType})`).join(', ')}</dd></div>
        </dl>
        {o.clinicalNote ? <p className="mt-3 text-sm"><span className="text-muted-foreground">Doctor’s note:</span> {o.clinicalNote}</p> : null}
        {o.decisionReason ? <Notice tone="warning" className="mt-3">Reason recorded: {o.decisionReason}</Notice> : null}
        {o.status === 'sent' || o.status === 'accepted' ? (
          <div className="mt-4 flex flex-wrap items-start gap-2">
            {o.status === 'sent' ? <Button size="sm" disabled={accept.isPending} onClick={() => run(accept.mutateAsync(undefined), 'Order accepted')}>Accept order</Button> : null}
            <ReasonAction label="Reject" prompt="Reason (the doctor sees it)" variant="destructive" onSubmit={(r) => run(reject.mutateAsync(r), 'Order rejected. The doctor and patient have been told.')} />
          </div>
        ) : null}
      </Section>

      <Section title="Samples" description="Each sample gets a code. Write it on the container.">
        {o.samples.length ? (
          <ul className="mb-4 space-y-2 text-sm">
            {o.samples.map((s) => {
              const next = NEXT_STEP[s.status];
              return (
                <li key={s.sampleId} className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold">{s.sampleCode}</span>
                  <span className="capitalize">{s.specimenType}</span>
                  <StatusBadge value={s.status} />
                  <span className="text-muted-foreground">taken {when(s.collectedAt)}</span>
                  {s.rejectedReason ? <span className="text-rose-700">Rejected: {s.rejectedReason}</span> : null}
                  {!closed && next ? (
                    <Button size="sm" variant="outline" disabled={move.isPending} onClick={() => run(move.mutateAsync({ sampleId: s.sampleId, action: next.action }), 'Sample updated')}>{next.label}</Button>
                  ) : null}
                  {!closed && s.status !== 'done' && s.status !== 'rejected' ? (
                    <ReasonAction label="Reject sample" prompt="Why the sample cannot be used" variant="ghost"
                      onSubmit={(note) => run(move.mutateAsync({ sampleId: s.sampleId, action: 'reject', note }), 'Sample rejected')} />
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : <p className="mb-3 text-sm text-muted-foreground">No samples yet.</p>}
        {working ? (
          o.status === 'accepted' || o.status === 'in_progress' ? (
            <form onSubmit={takeSample} className="flex flex-wrap items-end gap-2">
              <label className="space-y-1 text-sm">
                <span className={LABEL}>Specimen</span>
                <select className={`${SELECT} w-40`} value={specimen || specimens[0] || ''} onChange={(e) => setSpecimen(e.target.value)}>
                  {specimens.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm">
                <span className={LABEL}>Note (optional)</span>
                <Input className="w-64" value={sampleNote} onChange={(e) => setSampleNote(e.target.value)} maxLength={500} />
              </label>
              <Button type="submit" size="sm" disabled={collect.isPending}>Record sample</Button>
            </form>
          ) : null
        ) : o.status === 'sent' ? <p className="text-sm text-muted-foreground">Accept the order before taking a sample.</p> : null}
        {o.sampleEvents.length ? (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-muted-foreground">Sample history ({o.sampleEvents.length})</summary>
            <ol className="mt-2 space-y-1">
              {o.sampleEvents.map((e) => {
                const code = o.samples.find((s) => s.sampleId === e.sampleId)?.sampleCode ?? '';
                return <li key={e.eventId}>{when(e.createdAt)} · <span className="font-mono">{code}</span> · {words(e.fromStatus) || 'new'} → {words(e.toStatus)}{e.note ? ` · ${e.note}` : ''}</li>;
              })}
            </ol>
          </details>
        ) : null}
      </Section>

      {o.tests.map((t) => (
        <TestResults key={t.itemId} order={o} test={t} facilityId={facilityId} canEnter={canEnterResults} />
      ))}
      {!canEnterResults ? <Notice tone="info">Only this laboratory’s licensed technicians can enter and release results.</Notice> : null}
    </div>
  );
}

function TestResults({ order: o, test: t, facilityId, canEnter }: { order: LabOrderDetail; test: LabOrderDetail['tests'][number]; facilityId: string; canEnter: boolean }) {
  const { user } = useAuth();
  const enter = usePLMutation((body: ResultInput) => PL.enterResult(facilityId, o.orderId, t.itemId, body));
  const release = usePLMutation((resultId: string) => PL.releaseResult(facilityId, resultId));
  const discard = usePLMutation((resultId: string) => PL.discardResult(facilityId, resultId));
  const empty = { value: '', unit: '', referenceRange: '', flag: '' as ResultFlag | '', method: '', comment: '', correctionReason: '' };
  const [form, setForm] = useState(empty);
  const preliminary = t.versions.find((v) => v.status === 'preliminary');
  const released = t.versions.find((v) => v.status === 'released');
  const sampleReady = o.samples.some((s) => s.specimenType === t.specimenType && ['received', 'processing', 'done'].includes(s.status));
  const canAdd = canEnter && !preliminary && (o.status === 'in_progress' || o.status === 'completed');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.value.trim() || !form.method.trim()) return fail('Enter the value and the method.');
    if (released && form.correctionReason.trim().length < 3) return fail('Give the reason for the correction.');
    const r = await run(
      enter.mutateAsync({
        value: form.value.trim(),
        unit: form.unit.trim() || null,
        referenceRange: form.referenceRange.trim() || null,
        flag: form.flag || null,
        method: form.method.trim(),
        comment: form.comment.trim() || null,
        correctionReason: released ? form.correctionReason.trim() : null,
      }),
      'Saved as preliminary. Another technician must release it.',
    );
    if (r) setForm(empty);
  };

  return (
    <Section
      title={<span className="flex flex-wrap items-center gap-2">{t.name} <span className="font-mono text-xs text-muted-foreground">{t.code}</span>{t.corrected ? <span className="rounded bg-amber-50 px-1.5 text-xs text-amber-800">corrected</span> : null}</span>}
      description={released ? `Released result: ${released.value}${released.unit ? ` ${released.unit}` : ''} (version ${released.version})` : 'No released result yet.'}
    >
      {t.versions.length ? (
        <DataTable>
          <thead><tr><th>Version</th><th>Status</th><th>Value</th><th>Range</th><th>Flag</th><th>Method</th><th>Entered</th><th>Released</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {t.versions.map((v) => {
              const mine = v.enteredBy.userId === user?.userId;
              return (
                <tr key={v.resultId}>
                  <td>{v.version}</td>
                  <td><StatusBadge value={v.status} /></td>
                  <td className="font-medium">{v.value}{v.unit ? ` ${v.unit}` : ''}{v.comment ? <div className="text-xs font-normal text-muted-foreground">{v.comment}</div> : null}{v.correctionReason ? <div className="text-xs font-normal text-amber-800">Correction: {v.correctionReason}</div> : null}</td>
                  <td>{v.referenceRange ?? '—'}</td>
                  <td><FlagBadge flag={v.flag} /></td>
                  <td className="max-w-40 text-xs">{v.method}</td>
                  <td className="whitespace-nowrap text-xs">{v.enteredBy.name ?? '—'}<div className="text-muted-foreground">{when(v.enteredAt)}</div></td>
                  <td className="whitespace-nowrap text-xs">{v.releasedBy ? <>{v.releasedBy.name}<div className="text-muted-foreground">{when(v.releasedAt)}</div></> : '—'}</td>
                  <td className="text-right">
                    {v.status === 'preliminary' && canEnter ? (
                      <span className="inline-flex flex-col items-end gap-1">
                        <span className="inline-flex gap-2">
                          <Button size="sm" disabled={mine || release.isPending} title={mine ? 'You entered this result. Another licensed technician must release it.' : undefined}
                            onClick={() => run(release.mutateAsync(v.resultId), 'Released. The patient and doctor have been told.')}>Release</Button>
                          <Button size="sm" variant="ghost" disabled={discard.isPending} onClick={() => run(discard.mutateAsync(v.resultId), 'Discarded')}>Discard</Button>
                        </span>
                        {mine ? <span className="text-xs text-muted-foreground">Entered by you: another technician releases it.</span> : null}
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : null}

      {canAdd ? (
        sampleReady ? (
          <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-sm"><span className={LABEL}>Value</span><Input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} maxLength={200} /></label>
            <label className="space-y-1 text-sm"><span className={LABEL}>Unit</span><Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} maxLength={30} /></label>
            <label className="space-y-1 text-sm"><span className={LABEL}>Reference range (this method)</span><Input value={form.referenceRange} onChange={(e) => setForm({ ...form, referenceRange: e.target.value })} maxLength={200} /></label>
            <label className="space-y-1 text-sm">
              <span className={LABEL}>Flag</span>
              <select className={SELECT} value={form.flag} onChange={(e) => setForm({ ...form, flag: e.target.value as ResultFlag | '' })}>
                <option value="">None</option>
                {RESULT_FLAGS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm lg:col-span-2"><span className={LABEL}>Method / instrument</span><Input value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} maxLength={150} /></label>
            <label className="space-y-1 text-sm sm:col-span-2 lg:col-span-3"><span className={LABEL}>Comment (optional)</span><textarea className={`${FIELD} min-h-14`} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} maxLength={1000} /></label>
            {released ? (
              <label className="space-y-1 text-sm sm:col-span-2 lg:col-span-3">
                <span className={LABEL}>Reason for the correction</span>
                <Input value={form.correctionReason} onChange={(e) => setForm({ ...form, correctionReason: e.target.value })} maxLength={500} />
                <span className="text-xs text-muted-foreground">The released result stays visible until the correction is released.</span>
              </label>
            ) : null}
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" size="sm" disabled={enter.isPending}>{released ? 'Enter correction' : 'Enter result'}</Button>
            </div>
          </form>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">A {t.specimenType} sample must reach the laboratory before a result can be entered.</p>
        )
      ) : null}
    </Section>
  );
}
