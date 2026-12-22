'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Receipt } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, StatCard, StatusBadge, errorText, formatDate, formatRwf } from '@/components/dashboard/common';
import { LABEL, SELECT, kigaliToday, label, useWorkspace } from '@/components/facility/ops/shared';
import { useBilling } from '@/hooks/useFacilityOps';

// FA11: invoices for appointments at this facility, with totals.

const STATUSES = ['pending', 'paid', 'overdue', 'cancelled', 'refunded'];

export default function FacilityBillingPage() {
  const { facilityId } = useWorkspace();
  const [filters, setFilters] = useState({ from: kigaliToday(-30), to: kigaliToday(), status: '' });
  const billing = useBilling(facilityId, { from: filters.from || undefined, to: filters.to || undefined, status: filters.status || undefined });
  const b = billing.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5"><span className={LABEL}>From</span><Input type="date" value={filters.from} onChange={(e) => setFilters((s) => ({ ...s, from: e.target.value }))} /></label>
        <label className="space-y-1.5"><span className={LABEL}>To</span><Input type="date" value={filters.to} onChange={(e) => setFilters((s) => ({ ...s, to: e.target.value }))} /></label>
        <label className="w-40 space-y-1.5">
          <span className={LABEL}>Status</span>
          <select className={SELECT} value={filters.status} onChange={(e) => setFilters((s) => ({ ...s, status: e.target.value }))}>
            <option value="">Any</option>
            {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </label>
        <Link href={`/facility/${facilityId}/claims`} className="ml-auto text-sm font-medium text-brand-700 underline-offset-2 hover:underline">
          Insurance claims and reconciliation →
        </Link>
      </div>

      {billing.isLoading ? (
        <Loading />
      ) : billing.error ? (
        <Notice tone="error">{errorText(billing.error, 'Billing could not be loaded.')}</Notice>
      ) : b ? (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <StatCard label="Paid" value={formatRwf(b.totals.paidGross)} hint={`${b.totals.count} invoice(s)`} />
            <StatCard label="Refunded" value={formatRwf(b.totals.refunded)} />
            <StatCard label="Net" value={formatRwf(b.totals.net)} />
            <StatCard label="Pending" value={formatRwf(b.totals.pending)} />
          </div>
          {!b.facility.settlementAccountRef ? (
            <Notice tone="warning">No settlement account is recorded for this facility. A platform admin sets it.</Notice>
          ) : null}
          <Section flush title="Invoices">
            {!b.invoices.length ? (
              <Empty icon={Receipt}>No invoices for these filters.</Empty>
            ) : (
              <DataTable>
                <thead>
                  <tr><th>Invoice</th><th>Date</th><th>Patient</th><th>Doctor</th><th>Service</th><th>Total</th><th>Refunded</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {b.invoices.map((i) => (
                    <tr key={i.invoiceId}>
                      <td className="font-medium text-slate-900">{i.invoiceNumber}</td>
                      <td className="whitespace-nowrap">{formatDate(i.invoiceDate)}</td>
                      <td>{i.patientName ?? '—'}</td>
                      <td>{i.doctorName ?? '—'}</td>
                      <td>{i.serviceName ?? '—'}</td>
                      <td className="whitespace-nowrap">{formatRwf(i.total)}</td>
                      <td className="whitespace-nowrap">{Number(i.refunded) ? formatRwf(i.refunded) : '—'}</td>
                      <td><StatusBadge value={i.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )}
          </Section>
        </>
      ) : null}
    </div>
  );
}
