'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { LABEL, SELECT, useWorkspace } from '@/components/facility/ops/shared';
import { ReasonAction } from '@/components/clinical/shared';
import { itemLine } from '@/components/clinical/PrescriptionsSection';
import { FIELD, VERDICT_TEXT, fail, run, when, words } from '@/components/pharmacy-lab/shared';
import { usePLMutation, usePharmacyOrder, useProducts } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { AvailabilityStatus, FulfilmentAction, PharmacyOrderDetail, PharmacyProduct } from '@/types/pharmacy-lab';

// PH04–PH11: one order, from verification to handover. The buttons follow the server's rules:
// verifying, accepting, rejecting, substitutions and dispensing are for this pharmacy's licensed
// pharmacists; any pharmacy staff member can confirm availability and record the handover.

export default function PharmacyOrderPage() {
  const { facilityId, role } = useWorkspace();
  const { orderId } = useParams<{ orderId: string }>();
  const order = usePharmacyOrder(facilityId, orderId);
  const products = useProducts(facilityId);
  const isPharmacist = role === 'pharmacist';

  if (order.isLoading) return <Loading />;
  if (order.error || !order.data) return <Notice tone="error">{errorText(order.error, 'This order could not be opened.')}</Notice>;
  const o = order.data;
  const open = o.status === 'sent' || o.status === 'accepted';

  return (
    <div className="space-y-6">
      <Link href={`/facility/${facilityId}/pharmacy-orders`} className="text-xs text-muted-foreground hover:underline">← All prescriptions</Link>

      <Section
        title={<span className="flex flex-wrap items-center gap-2">{o.patient.name || 'Patient'} <StatusBadge value={o.status} /></span>}
        description={`Received ${when(o.createdAt)} · ${o.fulfilment === 'collection' ? 'Collection at the pharmacy' : `Delivery to ${[o.deliveryAddress, o.deliveryDistrict].filter(Boolean).join(', ')}`}`}
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Date of birth</dt><dd>{o.patient.dateOfBirth ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Prescriber</dt><dd>{o.prescription.prescriber.name ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Signed / valid until</dt><dd>{when(o.prescription.signedAt)} / {when(o.prescription.validUntil)}</dd></div>
        </dl>
        {o.decisionReason ? <Notice tone="warning" className="mt-4">Reason recorded: {o.decisionReason}</Notice> : null}
      </Section>

      <Section title="Prescribed items">
        {o.prescription.items.length ? (
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {o.prescription.items.map((i, k) => (
              <li key={k}>
                {itemLine(i)} <span className="font-mono text-xs text-muted-foreground">{i.medicineCode}</span>
                {i.instructions ? <span className="block text-muted-foreground">{i.instructions}</span> : null}
              </li>
            ))}
          </ol>
        ) : (
          <Notice tone="error">The prescription failed its integrity check, so its content is not shown. Reject the order.</Notice>
        )}
        {o.prescription.notes ? <p className="mt-3 text-sm text-slate-700">Prescriber’s note: {o.prescription.notes}</p> : null}
      </Section>

      <Verification order={o} facilityId={facilityId} isPharmacist={isPharmacist} open={open} />
      {o.prescription.items.length ? <Availability order={o} facilityId={facilityId} open={open} /> : null}
      {o.prescription.items.length ? <Substitutions order={o} facilityId={facilityId} isPharmacist={isPharmacist} open={open} products={products.data ?? []} /> : null}
      {o.status === 'accepted' && isPharmacist ? <Dispense order={o} facilityId={facilityId} products={products.data ?? []} /> : null}
      {o.status === 'accepted' && !isPharmacist ? <Notice tone="info">A pharmacist of this pharmacy dispenses the order.</Notice> : null}
      <Handover order={o} facilityId={facilityId} />

      {o.dispenseLines.length ? (
        <Section flush title="Dispensed">
          <DataTable>
            <thead><tr><th>Item</th><th>Prescribed</th><th>Dispensed</th><th>Quantity</th><th>Batch</th></tr></thead>
            <tbody>
              {o.dispenseLines.map((l) => {
                const product = products.data?.find((p) => p.productId === l.productId);
                return (
                  <tr key={l.lineId}>
                    <td>{l.itemIndex + 1}</td>
                    <td className="font-mono text-xs">{l.prescribedCode}</td>
                    <td>
                      {product?.brandName ?? l.dispensedCode}
                      {l.substitutionId ? <span className="ml-2 rounded bg-amber-50 px-1.5 text-xs text-amber-800">approved substitute</span> : null}
                    </td>
                    <td>{l.quantity}</td>
                    <td>{l.batchNumber ?? '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        </Section>
      ) : null}

      <Section title="History">
        <ol className="space-y-2 text-sm">
          {o.events.map((e) => (
            <li key={e.eventId} className="flex flex-wrap gap-x-3">
              <span className="whitespace-nowrap text-muted-foreground">{when(e.createdAt)}</span>
              <span className="font-medium capitalize">{words(e.kind)}</span>
              {e.toStatus && e.fromStatus ? <span className="text-muted-foreground">{words(e.fromStatus)} → {words(e.toStatus)}</span> : null}
              {e.note ? <span className="text-slate-700">{e.note}</span> : null}
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

function Verification({ order: o, facilityId, isPharmacist, open }: { order: PharmacyOrderDetail; facilityId: string; isPharmacist: boolean; open: boolean }) {
  const verify = usePLMutation(() => PL.verifyOrder(facilityId, o.orderId));
  const accept = usePLMutation(() => PL.acceptOrder(facilityId, o.orderId));
  const reject = usePLMutation((reason: string) => PL.rejectOrder(facilityId, o.orderId, reason));
  const v = o.verification;
  return (
    <Section title="Verification" description="Checks the signature, the prescriber's registration, the patient, expiry, cancellation and earlier dispensing.">
      {v ? (
        <div className={`flex items-start gap-2 rounded-lg p-3 text-sm ${v.verdict === 'valid' ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>
          {v.verdict === 'valid' ? <ShieldCheck className="mt-0.5 size-4" /> : <ShieldAlert className="mt-0.5 size-4" />}
          <div>
            <div className="font-medium">{VERDICT_TEXT[v.verdict] ?? words(v.verdict)}</div>
            {v.reason ? <div>{v.reason}</div> : null}
            <div className="text-xs opacity-80">
              Checked {when(v.checkedAt)} · signature {v.integrity} · prescriber {v.prescriberVerified ? 'verified' : 'not verified'}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Not verified yet.</p>
      )}
      {open ? (
        isPharmacist ? (
          <div className="mt-4 flex flex-wrap items-start gap-2">
            <Button size="sm" variant="outline" disabled={verify.isPending} onClick={() => run(verify.mutateAsync(undefined), 'Verification recorded')}>
              {v ? 'Verify again' : 'Verify prescription'}
            </Button>
            {o.status === 'sent' ? (
              <Button size="sm" disabled={accept.isPending || v?.verdict !== 'valid'} onClick={() => run(accept.mutateAsync(undefined), 'Order accepted. The patient has been told.')}>
                Accept order
              </Button>
            ) : null}
            <ReasonAction label="Reject" prompt="Reason the patient will see" variant="destructive" onSubmit={(r) => run(reject.mutateAsync(r), 'Order rejected. The patient has been told.')} />
            {o.status === 'sent' && v?.verdict !== 'valid' ? <p className="w-full text-xs text-muted-foreground">Accepting needs a valid verification; the server checks it again when you accept.</p> : null}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">Only a licensed pharmacist of this pharmacy can verify, accept or reject.</p>
        )
      ) : null}
    </Section>
  );
}

function Availability({ order: o, facilityId, open }: { order: PharmacyOrderDetail; facilityId: string; open: boolean }) {
  const save = usePLMutation((items: { itemIndex: number; status: AvailabilityStatus; quantityAvailable?: number | null }[]) =>
    PL.confirmAvailability(facilityId, o.orderId, items));
  const [rows, setRows] = useState<{ status: AvailabilityStatus; qty: string }[]>([]);
  useEffect(() => {
    setRows(o.prescription.items.map((_, k) => {
      const a = o.availability?.find((x) => x.itemIndex === k);
      return { status: a?.status ?? 'available', qty: a?.quantityAvailable != null ? String(a.quantityAvailable) : '' };
    }));
  }, [o]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await run(
      save.mutateAsync(rows.map((r, k) => ({ itemIndex: k, status: r.status, quantityAvailable: r.qty.trim() ? Number(r.qty) : null }))),
      'Availability confirmed. The patient can see it.',
    );
  };

  return (
    <Section
      title="Availability"
      description={o.availabilityCheckedAt ? `Last confirmed ${when(o.availabilityCheckedAt)}. The patient sees this with its time.` : 'Not confirmed yet.'}
    >
      {o.availability?.length ? (
        <ul className="mb-4 space-y-1 text-sm">
          {o.availability.map((a) => (
            <li key={a.itemIndex}>
              Item {a.itemIndex + 1} <span className="font-mono text-xs">{a.medicineCode}</span>: <strong className="capitalize">{a.status}</strong>
              {a.quantityAvailable != null ? ` (${a.quantityAvailable})` : ''} <span className="text-muted-foreground">· stock held then: {a.stockOnHand}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {open ? (
        <form onSubmit={submit} className="space-y-3">
          {o.prescription.items.map((item, k) => (
            <div key={k} className="grid gap-2 text-sm sm:grid-cols-[1fr_12rem_8rem] sm:items-center">
              <span>{k + 1}. {item.name} {item.strength} <span className="text-muted-foreground">· prescribed {item.quantity}</span></span>
              <select className={SELECT} value={rows[k]?.status ?? 'available'} aria-label={`Availability of item ${k + 1}`}
                onChange={(e) => setRows((s) => s.map((r, j) => (j === k ? { ...r, status: e.target.value as AvailabilityStatus } : r)))}>
                <option value="available">Available</option>
                <option value="partial">Partly available</option>
                <option value="unavailable">Unavailable</option>
              </select>
              <Input type="number" min={0} placeholder="Quantity" aria-label={`Quantity available of item ${k + 1}`} value={rows[k]?.qty ?? ''}
                disabled={rows[k]?.status === 'unavailable'}
                onChange={(e) => setRows((s) => s.map((r, j) => (j === k ? { ...r, qty: e.target.value } : r)))} />
            </div>
          ))}
          <Button type="submit" size="sm" disabled={save.isPending}>Confirm availability</Button>
        </form>
      ) : null}
    </Section>
  );
}

function Substitutions({ order: o, facilityId, isPharmacist, open, products }: { order: PharmacyOrderDetail; facilityId: string; isPharmacist: boolean; open: boolean; products: PharmacyProduct[] }) {
  const request = usePLMutation((body: { itemIndex: number; proposedCode: string; reason: string }) => PL.requestSubstitution(facilityId, o.orderId, body));
  const withdraw = usePLMutation((requestId: string) => PL.withdrawSubstitution(facilityId, o.orderId, requestId));
  const [itemIndex, setItemIndex] = useState(0);
  const [code, setCode] = useState('');
  const codes = [...new Set(products.map((p) => p.medicineCode))];

  return (
    <Section title="Substitutions" description="Dispensing a different medicine than prescribed needs the prescriber's approval. Another brand of the same medicine does not.">
      {o.substitutions.length ? (
        <ul className="mb-4 space-y-2 text-sm">
          {o.substitutions.map((s) => (
            <li key={s.requestId} className="flex flex-wrap items-center gap-2">
              Item {s.itemIndex + 1}: <span className="font-mono text-xs">{s.originalCode}</span> → <span className="font-mono text-xs">{s.proposedCode}</span>
              <StatusBadge value={s.status} />
              <span className="text-muted-foreground">{s.reason}</span>
              {s.decisionNote ? <span className="text-slate-700">Prescriber: {s.decisionNote}</span> : null}
              {s.status === 'pending' && isPharmacist ? (
                <Button size="sm" variant="ghost" disabled={withdraw.isPending} onClick={() => run(withdraw.mutateAsync(s.requestId), 'Request withdrawn')}>Withdraw</Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-3 text-sm text-muted-foreground">No substitution requests.</p>
      )}
      {open && isPharmacist ? (
        <ReasonAction
          label="Request a substitution"
          prompt="Reason for the prescriber"
          submitLabel="Send to the prescriber"
          onSubmit={(reason) => {
            if (!code.trim()) return Promise.resolve(fail('Enter the medicine code to substitute'));
            return run(request.mutateAsync({ itemIndex, proposedCode: code.trim(), reason }), 'Request sent to the prescriber');
          }}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className={LABEL}>Prescribed item</span>
              <select className={SELECT} value={itemIndex} onChange={(e) => setItemIndex(Number(e.target.value))}>
                {o.prescription.items.map((i, k) => <option key={k} value={k}>{k + 1}. {i.name} {i.strength}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className={LABEL}>Substitute medicine code (approved list)</span>
              <input className={FIELD} list="substitute-codes" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. ibuprofen-400mg-tab" />
              <datalist id="substitute-codes">{codes.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
          </div>
        </ReasonAction>
      ) : null}
    </Section>
  );
}

function Dispense({ order: o, facilityId, products }: { order: PharmacyOrderDetail; facilityId: string; products: PharmacyProduct[] }) {
  const dispense = usePLMutation((lines: { itemIndex: number; productId: string; quantity: number; batchNumber?: string }[]) => PL.dispenseOrder(facilityId, o.orderId, lines));
  const approved = useMemo(() => o.substitutions.filter((s) => s.status === 'approved'), [o.substitutions]);
  const choices = (k: number) => {
    const code = o.prescription.items[k].medicineCode;
    const allowed = new Set([code, ...approved.filter((s) => s.itemIndex === k).map((s) => s.proposedCode)]);
    return products.filter((p) => p.status === 'active' && allowed.has(p.medicineCode));
  };
  const [lines, setLines] = useState<{ productId: string; quantity: string; batch: string }[]>(() => o.prescription.items.map(() => ({ productId: '', quantity: '', batch: '' })));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.some((l) => !l.productId || !(Number(l.quantity) > 0))) {
      fail('Choose a product and a quantity for every item');
      return;
    }
    if (!window.confirm('Dispense now? Stock is taken out and the prescription is marked used. This cannot be undone.')) return;
    await run(
      dispense.mutateAsync(lines.map((l, k) => ({ itemIndex: k, productId: l.productId, quantity: Number(l.quantity), batchNumber: l.batch.trim() || undefined }))),
      'Dispensed. The patient has their code.',
    );
  };

  return (
    <Section title="Dispense" description="One line per prescribed item. Only the prescribed medicine, or an approved substitute, can be chosen.">
      <form onSubmit={submit} className="space-y-3">
        {o.prescription.items.map((item, k) => {
          const options = choices(k);
          return (
            <div key={k} className="grid gap-2 text-sm lg:grid-cols-[1fr_16rem_7rem_9rem] lg:items-center">
              <span>{k + 1}. {item.name} {item.strength} <span className="text-muted-foreground">· {item.quantity}</span></span>
              <select className={SELECT} value={lines[k]?.productId ?? ''} aria-label={`Product for item ${k + 1}`}
                onChange={(e) => setLines((s) => s.map((l, j) => (j === k ? { ...l, productId: e.target.value } : l)))}>
                <option value="">{options.length ? 'Choose a product…' : 'No matching product in stock list'}</option>
                {options.map((p) => (
                  <option key={p.productId} value={p.productId}>
                    {p.brandName}{p.medicineCode !== item.medicineCode ? ' (substitute)' : ''} · {p.stockOnHand} in stock
                  </option>
                ))}
              </select>
              <Input type="number" min={1} placeholder="Qty" aria-label={`Quantity for item ${k + 1}`} value={lines[k]?.quantity ?? ''}
                onChange={(e) => setLines((s) => s.map((l, j) => (j === k ? { ...l, quantity: e.target.value } : l)))} />
              <Input placeholder="Batch (optional)" aria-label={`Batch for item ${k + 1}`} value={lines[k]?.batch ?? ''} maxLength={50}
                onChange={(e) => setLines((s) => s.map((l, j) => (j === k ? { ...l, batch: e.target.value } : l)))} />
            </div>
          );
        })}
        <Button type="submit" disabled={dispense.isPending}>{dispense.isPending ? 'Dispensing…' : 'Dispense'}</Button>
      </form>
    </Section>
  );
}

function Handover({ order: o, facilityId }: { order: PharmacyOrderDetail; facilityId: string }) {
  const act = usePLMutation(({ action, body }: { action: FulfilmentAction; body: { code?: string; reason?: string } }) =>
    PL.fulfilOrder(facilityId, o.orderId, action, body));
  const [code, setCode] = useState('');
  const s = o.status;
  const canCollect = o.fulfilment === 'collection' && s === 'dispensed';
  const canDispatch = o.fulfilment === 'delivery' && (s === 'dispensed' || s === 'delivery_failed');
  const outForDelivery = s === 'out_for_delivery';
  const canReturn = s === 'dispensed' || s === 'delivery_failed';
  if (!canCollect && !canDispatch && !outForDelivery && !canReturn) return null;

  const withCode = async (action: 'collect' | 'deliver') => {
    if (!/^\d{6}$/.test(code.trim())) {
      fail('Enter the patient’s 6-digit code');
      return;
    }
    const r = await run(act.mutateAsync({ action, body: { code: code.trim() } }), action === 'collect' ? 'Collected' : 'Delivered');
    if (r) setCode('');
  };

  return (
    <Section title={o.fulfilment === 'collection' ? 'Collection' : 'Delivery'} description="The patient's 6-digit code confirms the handover.">
      <div className="flex flex-wrap items-start gap-2">
        {canCollect || outForDelivery ? (
          <>
            <Input className="w-36" inputMode="numeric" maxLength={6} placeholder="Patient code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Patient code" />
            <Button size="sm" disabled={act.isPending} onClick={() => withCode(canCollect ? 'collect' : 'deliver')}>
              {canCollect ? 'Hand over' : 'Confirm delivery'}
            </Button>
          </>
        ) : null}
        {canDispatch ? (
          <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => run(act.mutateAsync({ action: 'dispatch', body: {} }), 'Out for delivery. The patient has been told.')}>
            {s === 'delivery_failed' ? 'Try delivery again' : 'Send out for delivery'}
          </Button>
        ) : null}
        {outForDelivery ? (
          <ReasonAction label="Delivery failed" prompt="What happened" onSubmit={(reason) => run(act.mutateAsync({ action: 'delivery_failed', body: { reason } }), 'Failed delivery recorded')} />
        ) : null}
        {canReturn ? (
          <ReasonAction label="Return to stock" prompt="Why the medicines come back" variant="destructive"
            onSubmit={(reason) => run(act.mutateAsync({ action: 'return', body: { reason } }), 'Returned. Stock restored and the prescription freed.')} />
        ) : null}
      </div>
    </Section>
  );
}
