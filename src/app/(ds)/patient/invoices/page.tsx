'use client';

import { toast } from 'sonner';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { AlertTriangle, CheckCircle2, Download, FileText, RefreshCcw, Search, CreditCard, Receipt, Smartphone, Wallet } from 'lucide-react';
import { downloadInvoicePdf, useInitiatePayment } from '@/hooks/usePayments';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, ErrorState, Notice, PageHeader, Section, StatCard, StatGrid, StatusBadge, errorText, formatDate, formatRwf } from '@/components/dashboard/common';
import { formatNumber } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/invoices';
import common from '@/i18n/messages/common';
import { DemoPaymentDialog } from '@/components/payments/DemoPaymentDialog';
import { MobileMoneyDialog } from '@/components/payments/MobileMoneyDialog';
import { paymentOptions } from '@/lib/api/billing';
import type { PaymentOptions } from '@/contracts/generated/payments/payments.v1';

const DEMO_PAYMENTS_BUILD = process.env.NEXT_PUBLIC_DEMO_PAYMENTS_ENABLED === 'true';

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';

type Invoice = {
  invoiceId: string;
  invoiceNumber?: string;
  invoiceStatus?: 'pending' | 'paid' | 'cancelled';  // what the API returns
  invoiceDate?: string;  // YYYY-MM-DD
  totalAmount: number | string;
  // When the facility split the bill with an insurer (for example Mutuelle de Santé), the patient pays amountDue.
  insurerShare?: string | null;
  patientShare?: string | null;
  amountDue?: string | number;
  currency?: string;
  dueDate?: string;      // ISO
  createdAt?: string;    // ISO
  status?: 'paid' | 'unpaid' | 'overdue' | string;
  paidAt?: string | null; // ISO
  pdfUrl?: string;
  notes?: string;
};

export default function InvoicesPage() {
  const { user } = useAuthHooks();
  const initiatePayment = useInitiatePayment();

  const t = useT(text);
  const tc = useT(common);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | 'paid' | 'unpaid' | 'overdue'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'amount_desc' | 'amount_asc'>('newest');
  const [demoInvoice, setDemoInvoice] = useState<Invoice | null>(null);
  // The server says which ways to pay are switched on (Pesapal, MoMo / Airtel, demo).
  const [payOptions, setPayOptions] = useState<PaymentOptions | null>(null);
  useEffect(() => { paymentOptions().then(setPayOptions).catch(() => setPayOptions(null)); }, []);
  const DEMO_PAYMENTS_ENABLED = payOptions ? payOptions.demo : DEMO_PAYMENTS_BUILD;
  const checkoutOn = payOptions ? payOptions.checkout : true;
  const mobileOn = payOptions ? payOptions.mobileMoney.some((m) => m.available) : true;
  const [mobileInvoice, setMobileInvoice] = useState<Invoice | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/invoice/invoices/patient/${user.userId}`);
      const data = res.data?.data || res.data || [];
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      // Keep what is already shown; the message explains that the list could not be updated.
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  // helpers (Must be above any early return if used in hooks, or just kept in the component scope)
  // Invoices are in RWF unless the API says otherwise (this used to fall back to USD).
  const fmtMoney = (amt: number | string, ccy?: string) => {
    const n = Number(amt);
    if (!isFinite(n)) return `${amt ?? tc('dash')}`;
    if (!ccy || ccy.toUpperCase() === 'RWF') return formatRwf(n);
    return `${ccy.toUpperCase()} ${formatNumber(n)}`;
  };
  
  const fmtDate = (d?: string) => (d ? formatDate(d) : tc('dash'));
  
  const deriveStatus = (inv: Invoice) => {
    const s = (inv.invoiceStatus ?? inv.status ?? '').toLowerCase();
    if (s === 'paid') return 'paid';
    if (s === 'cancelled') return 'cancelled';
    if (inv.paidAt) return 'paid';
    const due = inv.dueDate ? new Date(inv.dueDate) : null;
    if (due && due.getTime() < Date.now()) return 'overdue';
    return 'unpaid';
  };

  const filtered = useMemo(() => {
    let rows = [...invoices];
    const query = q.trim().toLowerCase();
    if (query) {
      rows = rows.filter(r =>
        (r.invoiceId ?? '').toLowerCase().includes(query) ||
        (r.notes ?? '').toLowerCase().includes(query)
      );
    }
    if (status !== 'all') {
      rows = rows.filter(r => deriveStatus(r) === status);
    }
    switch (sortBy) {
      case 'newest':
        rows.sort((a, b) => +(new Date(b.createdAt ?? b.dueDate ?? 0)) - +(new Date(a.createdAt ?? a.dueDate ?? 0)));
        break;
      case 'oldest':
        rows.sort((a, b) => +(new Date(a.createdAt ?? a.dueDate ?? 0)) - +(new Date(b.createdAt ?? b.dueDate ?? 0)));
        break;
      case 'amount_desc':
        rows.sort((a, b) => Number(b.totalAmount) - Number(a.totalAmount));
        break;
      case 'amount_asc':
        rows.sort((a, b) => Number(a.totalAmount) - Number(b.totalAmount));
        break;
    }
    return rows;
  }, [invoices, q, status, sortBy]);

  // early return AFTER hooks
  if (!user || user.userType !== 'patient') {
    return (
      <Notice tone="error">{t('signInAsPatient')}</Notice>
    );
  }

  const handlePay = (inv: Invoice) => {
    initiatePayment.mutate(
      { invoiceId: inv.invoiceId },
      {
        onSuccess: (result) => {
          window.location.href = result.redirectUrl;
        },
        onError: (err) => {
          toast.error(errorText(err, t('payFailed')));
        },
      },
    );
  };

  const summary = invoices.reduce(
    (acc, inv) => {
      const s = deriveStatus(inv);
      if (s === 'unpaid' || s === 'overdue') {
        acc.open += 1;
        acc.due += Number(inv.amountDue ?? inv.totalAmount) || 0;
      }
      if (s === 'overdue') acc.overdue += 1;
      if (s === 'paid') acc.paid += 1;
      return acc;
    },
    { open: 0, due: 0, overdue: 0, paid: 0 },
  );
  const dash = loading && invoices.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button variant="outline" className="h-11" onClick={load} disabled={loading}>
            <RefreshCcw className={loading ? 'animate-spin' : undefined} aria-hidden /> {t('refresh')}
          </Button>
        }
      />

      {error && invoices.length > 0 ? <Notice tone="error">{errorText(error, t('loadFailed'))}</Notice> : null}

      <StatGrid>
        <StatCard label={t('statDue')} value={dash ? tc('dash') : Number(summary.due) ? formatRwf(summary.due) : 0} icon={Wallet} tone="amber" />
        <StatCard label={t('statUnpaid')} value={dash ? tc('dash') : summary.open} hint={t('statUnpaidHint')} icon={Receipt} tone="blue" />
        <StatCard label={t('statOverdue')} value={dash ? tc('dash') : summary.overdue} hint={t('statOverdueHint')} icon={AlertTriangle} tone="red" />
        <StatCard label={t('statPaid')} value={dash ? tc('dash') : summary.paid} icon={CheckCircle2} tone="green" />
      </StatGrid>

      <Section title={t('allInvoices')} description={t('shownCount', { count: filtered.length })} flush>
        {/* Toolbar */}
        <div className="grid grid-cols-2 gap-2 border-b border-border p-4 md:grid-cols-[1fr_180px_180px]">
          <div className="relative col-span-2 md:col-span-1">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="h-11 pl-9"
              aria-label={t('searchLabel')}
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'all' | 'paid' | 'unpaid' | 'overdue')}
            className={selectClass}
            aria-label={t('filterStatus')}
          >
            <option value="all">{t('statusAll')}</option>
            <option value="paid">{t('statPaid')}</option>
            <option value="unpaid">{t('statUnpaid')}</option>
            <option value="overdue">{t('statOverdue')}</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'amount_desc' | 'amount_asc')}
            className={selectClass}
            aria-label={t('sortLabel')}
          >
            <option value="newest">{t('sortNewest')}</option>
            <option value="oldest">{t('sortOldest')}</option>
            <option value="amount_desc">{t('sortAmountDesc')}</option>
            <option value="amount_asc">{t('sortAmountAsc')}</option>
          </select>
        </div>

        {error && !loading && invoices.length === 0 ? (
          <ErrorState error={error} message={errorText(error, t('loadFailed'))} onRetry={load} />
        ) : !loading && filtered.length === 0 ? (
          invoices.length === 0 ? (
            <Empty
              icon={Receipt}
              action={
                <Button asChild variant="outline" className="h-11">
                  <Link href="/patient/search">{t('emptyNoneAction')}</Link>
                </Button>
              }
            >
              {t('emptyNone')}
            </Empty>
          ) : (
            <Empty
              icon={Receipt}
              action={
                <Button variant="outline" className="h-11" onClick={() => { setQ(''); setStatus('all'); }}>
                  {t('clearFilters')}
                </Button>
              }
            >
              {t('emptyFiltered')}
            </Empty>
          )
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>{t('colInvoice')}</th>
                <th>{t('colCreated')}</th>
                <th>{t('colDue')}</th>
                <th>{t('colStatus')}</th>
                <th className="text-right">{t('colAmount')}</th>
                <th className="text-right">{t('colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading && filtered.length === 0 &&
                [...Array(4)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((__, j) => (
                      <td key={j}><div className="h-4 w-20 animate-pulse rounded bg-slate-100" /></td>
                    ))}
                  </tr>
                ))}

              {!loading && filtered.map((inv) => {
                const s = deriveStatus(inv);
                const isUnpaid = s === 'unpaid' || s === 'overdue';

                return (
                  <tr key={inv.invoiceId}>
                    <td>
                      <p className="whitespace-nowrap font-medium text-slate-900">
                        {inv.invoiceNumber ?? t('invoiceShort', { id: inv.invoiceId?.slice(0, 8) })}
                      </p>
                      {inv.notes && <p className="max-w-[14rem] truncate text-xs text-muted-foreground">{inv.notes}</p>}
                    </td>
                    <td className="whitespace-nowrap text-slate-600">{fmtDate(inv.createdAt)}</td>
                    <td className="whitespace-nowrap text-slate-600">{fmtDate(inv.dueDate)}</td>
                    <td><StatusBadge value={s} /></td>
                    <td className="whitespace-nowrap text-right font-medium tabular-nums text-slate-900">
                      {fmtMoney(inv.amountDue ?? inv.totalAmount, inv.currency)}
                      {inv.insurerShare != null ? (
                        <p className="text-xs font-normal text-muted-foreground">{t('insurerPays', { share: fmtMoney(inv.insurerShare, inv.currency), total: fmtMoney(inv.totalAmount, inv.currency) })}</p>
                      ) : null}
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {inv.pdfUrl ? (
                          <Button size="sm" variant="outline" className="h-11" asChild>
                            <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" aria-label={t('viewInvoice', { number: inv.invoiceNumber ?? inv.invoiceId.slice(0, 8) })}>
                              <FileText aria-hidden /> {t('view')}
                            </a>
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" className="h-11" title={t('noPdf')} disabled>
                            <FileText aria-hidden /> {t('view')}
                          </Button>
                        )}

                        {isUnpaid ? (
                          <>
                            {checkoutOn ? (
                              <Button size="sm" className="h-11" onClick={() => handlePay(inv)} disabled={initiatePayment.isPending}>
                                <CreditCard aria-hidden /> {t('payNow')}
                              </Button>
                            ) : null}
                            {mobileOn ? (
                              <Button size="sm" variant="outline" className="h-11" onClick={() => setMobileInvoice(inv)}>
                                <Smartphone aria-hidden /> {t('mobileMoney')}
                              </Button>
                            ) : null}
                            {DEMO_PAYMENTS_ENABLED ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-11"
                                onClick={() => {
                                  setDemoInvoice(inv);
                                }}
                              >
                                {t('demoPayment')}
                              </Button>
                            ) : null}
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-11"
                            onClick={() => downloadInvoicePdf(inv.invoiceId, inv.invoiceNumber).catch((err) => toast.error(errorText(err, t('downloadFailed'))))}
                          >
                            <Download aria-hidden /> {t('export')}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>

      <MobileMoneyDialog
        invoice={mobileInvoice ? { invoiceId: mobileInvoice.invoiceId, invoiceNumber: mobileInvoice.invoiceNumber, amountDue: mobileInvoice.amountDue ?? mobileInvoice.totalAmount } : null}
        defaultPhone={user.phoneNumber}
        open={Boolean(mobileInvoice)}
        onOpenChange={(open) => { if (!open) setMobileInvoice(null); }}
        onPaid={(invoiceId, paidAt) => {
          setInvoices((current) =>
            current.map((invoice) => invoice.invoiceId === invoiceId ? { ...invoice, invoiceStatus: 'paid', status: 'paid', paidAt } : invoice),
          );
        }}
      />

      <DemoPaymentDialog
        invoice={demoInvoice}
        open={Boolean(demoInvoice)}
        onOpenChange={(open) => { if (!open) setDemoInvoice(null); }}
        onSuccess={({ invoiceId, paidAt }) => {
          setInvoices((current) =>
            current.map((invoice) => invoice.invoiceId === invoiceId
              ? { ...invoice, invoiceStatus: 'paid', status: 'paid', paidAt }
              : invoice),
          );
        }}
      />
    </div>
  );
}
