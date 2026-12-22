'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Loading, Notice, Section, errorText } from '@/components/dashboard/common';
import { LABEL, kigaliToday, useWorkspace } from '@/components/facility/ops/shared';
import { when, words } from '@/components/pharmacy-lab/shared';
import { useReconciliation } from '@/hooks/usePharmacyLab';

// PH12: orders, dispensing and stock side by side for a period. Anything that does not match is
// listed so staff can investigate it.

export default function ReconciliationPage() {
  const { facilityId } = useWorkspace();
  const [range, setRange] = useState({ from: kigaliToday(-30), to: kigaliToday() });
  const [period, setPeriod] = useState<{ from: string; to: string } | null>(range);
  const rec = useReconciliation(facilityId, period);
  const d = rec.data;
  const orderLink = (orderId: string) => <Link className="font-mono text-xs underline" href={`/facility/${facilityId}/pharmacy-orders/${orderId}`}>{orderId.slice(0, 8)}</Link>;

  return (
    <div className="space-y-6">
      <Section title="Period">
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setPeriod({ ...range }); }}>
          <label className="space-y-1.5"><span className={LABEL}>From</span><Input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></label>
          <label className="space-y-1.5"><span className={LABEL}>To</span><Input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></label>
          <Button type="submit">Run</Button>
        </form>
      </Section>

      {rec.isLoading ? <Loading /> : rec.error ? <Notice tone="error">{errorText(rec.error, 'The reconciliation could not be run.')}</Notice> : d ? (
        <>
          {d.reconciles ? (
            <Notice tone="success">Everything reconciles for {d.period.from} to {d.period.to}: every dispensing has its stock movement and no stock is negative.</Notice>
          ) : (
            <Notice tone="error"><strong>Unmatched records found.</strong> Investigate each item listed under “Unmatched” below.</Notice>
          )}

          <Section title="Orders in the period">
            {Object.keys(d.orders).length ? (
              <div className="flex flex-wrap gap-3 text-sm">
                {Object.entries(d.orders).map(([status, count]) => (
                  <span key={status} className="rounded-lg border border-border px-3 py-1.5"><span className="capitalize">{words(status)}</span>: <strong>{count}</strong></span>
                ))}
              </div>
            ) : <p className="text-sm text-muted-foreground">No orders.</p>}
          </Section>

          <Section flush title="Products">
            <DataTable>
              <thead><tr><th>Product</th><th>Received</th><th>Dispensed</th><th>Returned</th><th>Adjusted</th><th>Expired</th><th>In stock now</th></tr></thead>
              <tbody>
                {d.products.map((p) => (
                  <tr key={p.productId}>
                    <td>{p.brandName}<div className="font-mono text-xs text-muted-foreground">{p.medicineCode}</div></td>
                    <td className="tabular-nums">{p.received}</td>
                    <td className="tabular-nums">{p.dispensed}</td>
                    <td className="tabular-nums">{p.returned}</td>
                    <td className="tabular-nums">{p.adjusted}</td>
                    <td className="tabular-nums">{p.expired}</td>
                    <td className={`tabular-nums font-medium ${p.stockOnHand < 0 ? 'text-rose-700' : ''}`}>{p.stockOnHand}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </Section>

          <Section title="Unmatched" description={d.reconciles ? 'Nothing to investigate.' : 'Each list below should be empty.'}>
            <div className="space-y-4 text-sm">
              <Unmatched title="Dispensing without a stock movement" count={d.unmatched.linesWithoutMovement.length}>
                {d.unmatched.linesWithoutMovement.map((l) => <li key={l.lineId}>Order {orderLink(l.orderId)} · quantity {l.quantity}</li>)}
              </Unmatched>
              <Unmatched title="Quantity differs between dispensing and stock" count={d.unmatched.mismatchedQuantities.length}>
                {d.unmatched.mismatchedQuantities.map((l) => <li key={l.lineId}>Order {orderLink(l.orderId)} · dispensed {l.lineQuantity}, stock moved {l.movementQuantity}</li>)}
              </Unmatched>
              <Unmatched title="Dispensed orders without dispensing records" count={d.unmatched.dispensedWithoutLines.length}>
                {d.unmatched.dispensedWithoutLines.map((o) => <li key={o.orderId}>Order {orderLink(o.orderId)} · {words(o.status)}</li>)}
              </Unmatched>
              <Unmatched title={`Waiting more than ${d.staleAfterDays} days for handover`} count={d.unmatched.waitingTooLong.length}>
                {d.unmatched.waitingTooLong.map((o) => <li key={o.orderId}>Order {orderLink(o.orderId)} · {words(o.status)} since {when(o.updatedAt)}</li>)}
              </Unmatched>
              <Unmatched title="Negative stock" count={d.unmatched.negativeStock.length}>
                {d.unmatched.negativeStock.map((p) => <li key={p.productId}>{p.brandName}: {p.stockOnHand}</li>)}
              </Unmatched>
            </div>
          </Section>
        </>
      ) : null}
    </div>
  );
}

function Unmatched({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <div>
      <div className={`font-medium ${count ? 'text-rose-700' : 'text-slate-700'}`}>{title}: {count}</div>
      {count ? <ul className="mt-1 list-disc space-y-0.5 pl-5">{children}</ul> : null}
    </div>
  );
}
