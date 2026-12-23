'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CheckCircle2, CreditCard, Download, Link2, Receipt, Wallet } from 'lucide-react';
import api from '@/lib/api/api';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatCard, StatusBadge, errorText, formatDate, formatRwf } from '@/components/dashboard/common';
import { useSponsorDashboard } from '@/hooks/useDashboards';
import { downloadInvoicePdf, useInitiatePayment } from '@/hooks/usePayments';
import { cn } from '@/lib/utils';
import { DemoPaymentDialog } from '@/components/payments/DemoPaymentDialog';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/sponsor';
import common from '@/i18n/messages/common';

const DEMO_PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_DEMO_PAYMENTS_ENABLED === 'true';

type InvoiceRow = {
  invoiceId: string;
  invoiceNumber: string | null;
  totalAmount: string;
  invoiceStatus: 'pending' | 'paid' | 'cancelled' | 'refunded';
  invoiceDate: string;
  paidAt: string | null;
  patientUserId: string;
  patientName: string;
};

export default function SponsorInvoicesPage() {
  const t = useT(text);
  const tc = useT(common);
  const dashboard = useSponsorDashboard();
  const queryClient = useQueryClient();
  const patients = dashboard.data?.linkedPatients ?? [];
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [payingId, setPayingId] = useState<string | null>(null);
  const [demoInvoice, setDemoInvoice] = useState<InvoiceRow | null>(null);
  const pay = useInitiatePayment();

  const invoiceQueries = useQueries({
    queries: patients.map((p) => ({
      queryKey: ['sponsor', 'invoices', p.patientUserId],
      queryFn: async () => {
        const res = await api.get(`/invoice/invoices/patient/${p.patientUserId}`);
        const list = res.data?.data ?? [];
        return (Array.isArray(list) ? list : []).map((inv: Omit<InvoiceRow, 'patientUserId' | 'patientName'>) => ({
          ...inv,
          patientUserId: p.patientUserId,
          patientName: p.name,
        })) as InvoiceRow[];
      },
    })),
  });

  const loading = dashboard.isLoading || invoiceQueries.some((q) => q.isLoading);
  const failed = invoiceQueries.find((q) => q.error);

  const all = useMemo(
    () =>
      invoiceQueries
        .flatMap((q) => q.data ?? [])
        .sort((a, b) => (a.invoiceStatus === 'pending' ? 0 : 1) - (b.invoiceStatus === 'pending' ? 0 : 1) || b.invoiceDate.localeCompare(a.invoiceDate)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [invoiceQueries.map((q) => q.dataUpdatedAt).join()],
  );
  const pending = all.filter((i) => i.invoiceStatus === 'pending');
  const rows = filter === 'pending' ? pending : all;
  const dueTotal = pending.reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const paidCount = all.filter((i) => i.invoiceStatus === 'paid').length;

  const onPay = (inv: InvoiceRow) => {
    setPayingId(inv.invoiceId);
    pay.mutate(
      { invoiceId: inv.invoiceId },
      {
        onSuccess: (result) => {
          window.location.href = result.redirectUrl;
        },
        onError: (err) => {
          setPayingId(null);
          toast.error(errorText(err, t('payFailed')));
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('invoicesTitle')}
        description={t('invoicesDescription')}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t('amountDue')} value={loading ? tc('dash') : formatRwf(dueTotal)} icon={Wallet} tone="amber" />
        <StatCard label={t('statUnpaid')} value={loading ? tc('dash') : pending.length} icon={Receipt} tone="red" />
        <StatCard label={t('statPaid')} value={loading ? tc('dash') : paidCount} icon={CheckCircle2} tone="green" />
      </div>

      {dashboard.error || failed ? (
        <Notice tone="error">
          <span className="flex flex-wrap items-center gap-3">
            {t('someFailed')}
            <Button
              size="sm"
              variant="outline"
              className="h-11"
              onClick={() => {
                if (dashboard.error) void dashboard.refetch();
                invoiceQueries.forEach((q) => { if (q.error) void q.refetch(); });
              }}
            >
              {tc('retry')}
            </Button>
          </span>
        </Notice>
      ) : null}

      <Section
        flush
        title={t('invoicesForPatients')}
        description={loading ? undefined : t('linkedCount', { count: patients.length })}
        action={
          all.length > 0 ? (
            <div className="inline-flex rounded-lg border border-border bg-slate-50 p-0.5 text-sm" role="group" aria-label={t('showInvoices')}>
              {(['pending', 'all'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={filter === v}
                  onClick={() => setFilter(v)}
                  className={cn('min-h-11 rounded-md px-3 py-1.5 font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', filter === v ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700')}
                >
                  {v === 'pending' ? t('filterToPay', { count: pending.length }) : t('filterAll', { count: all.length })}
                </button>
              ))}
            </div>
          ) : null
        }
      >
        {loading ? (
          <div className="p-5"><Loading /></div>
        ) : patients.length === 0 ? (
          <Empty
            icon={Link2}
            action={<Button asChild variant="outline" className="h-11"><Link href="/sponsor/links">{t('linkPatient')}</Link></Button>}
          >
            {t('notLinked')}
          </Empty>
        ) : rows.length === 0 ? (
          <Empty
            icon={CheckCircle2}
            action={filter === 'pending' && all.length > 0 ? <Button variant="outline" className="h-11" onClick={() => setFilter('all')}>{t('allInvoices')}</Button> : undefined}
          >
            {filter === 'pending' ? t('nothingToPay') : t('noInvoices')}
          </Empty>
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>{t('colInvoice')}</th>
                <th>{t('colPatient')}</th>
                <th>{t('colDate')}</th>
                <th>{t('colStatus')}</th>
                <th className="text-right">{t('colAmount')}</th>
                <th className="text-right"><span className="sr-only">{t('colActions')}</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((inv) => (
                <tr key={inv.invoiceId}>
                  <td className="whitespace-nowrap font-medium text-slate-900">{inv.invoiceNumber ?? tc('dash')}</td>
                  <td className="whitespace-nowrap text-slate-700">{inv.patientName}</td>
                  <td className="whitespace-nowrap text-slate-600">{formatDate(inv.invoiceDate)}</td>
                  <td><StatusBadge value={inv.invoiceStatus === 'pending' ? 'unpaid' : inv.invoiceStatus} /></td>
                  <td className="whitespace-nowrap text-right font-medium tabular-nums text-slate-900">{formatRwf(inv.totalAmount)}</td>
                  <td className="whitespace-nowrap text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-11"
                        aria-label={t('downloadPdfLabel', { number: inv.invoiceNumber ?? inv.invoiceId.slice(0, 8) })}
                        onClick={() => downloadInvoicePdf(inv.invoiceId, inv.invoiceNumber ?? undefined).catch((err) => toast.error(errorText(err, t('downloadFailed'))))}
                      >
                        <Download aria-hidden /> {t('downloadPdf')}
                      </Button>
                      {inv.invoiceStatus === 'pending' ? (
                        <>
                          <Button size="sm" className="h-11" onClick={() => onPay(inv)} disabled={pay.isPending}>
                            <CreditCard aria-hidden /> {payingId === inv.invoiceId ? t('opening') : t('payNow')}
                          </Button>
                          {DEMO_PAYMENTS_ENABLED ? (
                            <Button size="sm" variant="outline" className="h-11" onClick={() => setDemoInvoice(inv)}>
                              {t('demoPayment')}
                            </Button>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
      <DemoPaymentDialog
        invoice={demoInvoice}
        open={Boolean(demoInvoice)}
        onOpenChange={(open) => { if (!open) setDemoInvoice(null); }}
        onSuccess={() => {
          void queryClient.invalidateQueries({ queryKey: ['sponsor', 'invoices'] });
        }}
      />
    </div>
  );
}
