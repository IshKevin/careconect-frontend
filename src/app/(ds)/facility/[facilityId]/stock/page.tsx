'use client';

import { useState } from 'react';
import { Boxes } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, errorText } from '@/components/dashboard/common';
import { LABEL, SELECT, kigaliToday, useWorkspace } from '@/components/facility/ops/shared';
import { fail, run, when, words } from '@/components/pharmacy-lab/shared';
import { useMovements, usePLMutation, useProducts } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { MovementInput } from '@/types/pharmacy-lab';

// PH06: stock moves only through recorded movements. Staff record deliveries, counted corrections and
// expired stock here; dispensing and returns are recorded by the order workflow.

const EMPTY = { productId: '', kind: 'receive' as MovementInput['kind'], quantity: '', batchNumber: '', expiryDate: '', reason: '' };

export default function StockPage() {
  const { facilityId } = useWorkspace();
  const products = useProducts(facilityId);
  const [filter, setFilter] = useState({ productId: '', from: kigaliToday(-30), to: kigaliToday() });
  const movements = useMovements(facilityId, { productId: filter.productId || undefined, from: filter.from || undefined, to: filter.to || undefined });
  const record = usePLMutation((body: MovementInput) => PL.recordMovement(facilityId, body));
  const [form, setForm] = useState(EMPTY);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(form.quantity);
    if (!form.productId) return fail('Choose a product.');
    if (!Number.isInteger(qty) || qty === 0) return fail('Enter a whole, non-zero quantity.');
    if (form.kind === 'receive' && (!form.batchNumber.trim() || !form.expiryDate)) return fail('A delivery needs its batch number and expiry date.');
    if (form.kind !== 'receive' && !form.reason.trim()) return fail('Say why the stock changed.');
    const r = await run(
      record.mutateAsync({
        productId: form.productId,
        kind: form.kind,
        quantity: qty,
        batchNumber: form.batchNumber.trim() || undefined,
        expiryDate: form.expiryDate || undefined,
        reason: form.reason.trim() || undefined,
      }),
      'Stock movement recorded',
    );
    if (r) setForm({ ...EMPTY, kind: form.kind });
  };

  const name = (productId: string) => products.data?.find((p) => p.productId === productId)?.brandName ?? productId;

  return (
    <div className="space-y-6">
      <Section title="Record a stock movement" description="Stock can never go below zero.">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5">
            <span className={LABEL}>Product</span>
            <select className={SELECT} value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
              <option value="">Choose…</option>
              {(products.data ?? []).map((p) => <option key={p.productId} value={p.productId}>{p.brandName} · {p.stockOnHand} in stock</option>)}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className={LABEL}>Movement</span>
            <select className={SELECT} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as MovementInput['kind'] })}>
              <option value="receive">Delivery received (adds stock)</option>
              <option value="adjust">Count correction (+ or −)</option>
              <option value="expire">Expired or damaged (removes stock)</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className={LABEL}>Quantity{form.kind === 'adjust' ? ' (negative to remove)' : ''}</span>
            <Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          </label>
          {form.kind === 'receive' ? (
            <>
              <label className="space-y-1.5"><span className={LABEL}>Batch number</span><Input value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} maxLength={50} /></label>
              <label className="space-y-1.5"><span className={LABEL}>Expiry date</span><Input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></label>
            </>
          ) : (
            <label className="space-y-1.5 sm:col-span-2"><span className={LABEL}>Reason</span><Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} maxLength={500} /></label>
          )}
          <div className="flex items-end">
            <Button type="submit" disabled={record.isPending}>Record</Button>
          </div>
        </form>
      </Section>

      <Section
        flush
        title="Stock movements"
        action={
          <span className="flex flex-wrap gap-2">
            <select className={`${SELECT} h-8 w-48`} value={filter.productId} onChange={(e) => setFilter({ ...filter, productId: e.target.value })} aria-label="Product">
              <option value="">All products</option>
              {(products.data ?? []).map((p) => <option key={p.productId} value={p.productId}>{p.brandName}</option>)}
            </select>
            <Input type="date" className="h-8 w-36" value={filter.from} onChange={(e) => setFilter({ ...filter, from: e.target.value })} aria-label="From" />
            <Input type="date" className="h-8 w-36" value={filter.to} onChange={(e) => setFilter({ ...filter, to: e.target.value })} aria-label="To" />
          </span>
        }
      >
        {movements.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : movements.error ? (
          <div className="p-5"><Notice tone="error">{errorText(movements.error, 'Movements could not be loaded.')}</Notice></div>
        ) : !movements.data?.length ? (
          <Empty icon={Boxes}>No movements in this period.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>When</th><th>Product</th><th>Movement</th><th>Quantity</th><th>Batch / expiry</th><th>Reason or order</th></tr></thead>
            <tbody>
              {movements.data.map(({ movement: m, brandName }) => (
                <tr key={m.movementId}>
                  <td className="whitespace-nowrap">{when(m.createdAt)}</td>
                  <td>{brandName ?? name(m.productId)}</td>
                  <td className="capitalize">{words(m.kind)}</td>
                  <td className={`tabular-nums ${m.quantity < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>{m.quantity > 0 ? `+${m.quantity}` : m.quantity}</td>
                  <td>{[m.batchNumber, m.expiryDate].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="max-w-xs text-sm">{m.reason ?? (m.orderId ? `Order ${m.orderId.slice(0, 8)}` : '—')}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
