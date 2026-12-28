'use client';

import { useRef, useState } from 'react';
import { ArrowRightLeft, Upload, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Notice, errorText, formatRwf } from '@/components/dashboard/common';
import { PayInvoice } from '@/components/billing/PayInvoice';
import { cnPill, payerLabel } from '@/components/billing/BookingPayment';
import { chooseRefundOrNewDate, updateTransfer, uploadTransferNote, type AppointmentBilling, type TransferStatus } from '@/lib/api/billing';
import { feeView } from '@/lib/billing';
import { formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/billing';

// What one appointment card says about paying (PAY-14..18) and the mutuelle transfer (BOOK-4/5).
// Care and the patient's file are never withheld because of an unpaid invoice (PAY-15).

type Billing = AppointmentBilling & {
  insurer?: { insurerId?: string; name?: string } | null;
  transfer?: { status?: TransferStatus; issuingFacility?: string | null; receivedOn?: string | null; hasNote?: boolean } | null;
};

const TRANSFER_KEY: Record<TransferStatus, 'transferNotRequested' | 'transferRequested' | 'transferReceived'> = {
  not_requested: 'transferNotRequested',
  requested: 'transferRequested',
  received: 'transferReceived',
};

export function AppointmentBillingPanel({
  appointmentId,
  billing,
  open,
  onChanged,
}: {
  appointmentId: string;
  billing: Billing | null | undefined;
  /** The visit is still to come (not completed, cancelled or missed). */
  open: boolean;
  onChanged: () => void;
}) {
  const t = useT(text);
  const [busy, setBusy] = useState(false);
  const [facility, setFacility] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  if (!billing) return null;
  const view = feeView(billing);
  const fee = billing.bookingFee;
  const payer = payerLabel(t, billing.payerType);
  const transfer = billing.transfer;
  const clinic = billing.clinicInvoice;

  const act = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      toast.success(done);
      onChanged();
    } catch (err) {
      toast.error(errorText(err, t('actionFailed')));
    } finally {
      setBusy(false);
    }
  };

  const feeText = view.key
    ? t(view.key, { amount: formatRwf(fee.amountRwf ?? 0), deadline: fee.deadline ? formatDateTime(fee.deadline) : '' })
    : null;

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {payer ? (
          <span className={cnPill('brand')}>
            {t('payerShort', { payer })}
            {billing.payerType === 'insured' && billing.insurer?.name ? ` · ${billing.insurer.name}` : ''}
          </span>
        ) : null}
        {view.notFinal ? <span className={cnPill('amber')}>{t('notFinal')}</span> : null}
        {billing.payerType === 'mutuelle' && transfer?.status ? (
          <span className={cnPill(transfer.status === 'received' ? 'green' : 'amber')}>
            <ArrowRightLeft className="size-3" aria-hidden /> {t(TRANSFER_KEY[transfer.status])}
          </span>
        ) : null}
      </div>

      {feeText ? (
        <Notice tone={view.tone}>
          <p>{feeText}</p>
          {view.canPay && fee.invoiceId ? (
            <div className="mt-2">
              <PayInvoice invoice={{ invoiceId: fee.invoiceId, invoiceNumber: fee.invoiceNumber, amountDue: fee.amountRwf ?? 0 }} onPaid={onChanged} />
              <p className="mt-2 text-xs opacity-80">{t('feeNotForCare')}</p>
            </div>
          ) : null}
          {view.askChoice ? (
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" className="h-11" disabled={busy} onClick={() => act(() => chooseRefundOrNewDate(appointmentId, 'new_date'), t('choiceNewDateDone'))}>
                {t('choiceNewDate')}
              </Button>
              <Button size="sm" variant="outline" className="h-11" disabled={busy} onClick={() => act(() => chooseRefundOrNewDate(appointmentId, 'refund'), t('choiceRefundDone'))}>
                {t('choiceRefund')}
              </Button>
            </div>
          ) : null}
        </Notice>
      ) : null}

      {billing.payerType === 'mutuelle' && open && transfer?.status !== 'received' ? (
        <div className="grid gap-2 rounded-xl border border-border bg-muted/40 p-3 text-sm">
          <p className="font-medium text-foreground">{t('transferTitle')}</p>
          <p className="text-muted-foreground">{t('transferReminder')}</p>
          <label className="grid gap-1.5">
            <span className="text-xs font-medium text-slate-700">{t('issuingFacility')}</span>
            <Input className="h-11" value={facility} maxLength={200} onChange={(e) => setFacility(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            {transfer?.status !== 'requested' ? (
              <Button
                size="sm"
                variant="outline"
                className="h-11"
                disabled={busy}
                onClick={() => act(() => updateTransfer(appointmentId, { status: 'requested', ...(facility.trim() ? { issuingFacility: facility.trim() } : {}) }), t('transferRequestedDone'))}
              >
                <CheckCircle2 aria-hidden /> {t('transferMarkRequested')}
              </Button>
            ) : null}
            <Button size="sm" className="h-11" disabled={busy} onClick={() => fileRef.current?.click()}>
              <Upload aria-hidden /> {t('transferUpload')}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              className="sr-only"
              aria-label={t('transferUpload')}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void act(() => uploadTransferNote(appointmentId, file, facility), t('transferUploaded'));
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground">{t('transferNeverBlocks')}</p>
        </div>
      ) : null}

      {clinic && clinic.invoiceId && clinic.status !== 'paid' && clinic.status !== 'cancelled' ? (
        <Notice tone="info">
          <p>{t('clinicInvoiceOpen', { number: clinic.invoiceNumber ?? '', amount: formatRwf(clinic.amountRwf ?? 0) })}</p>
          <div className="mt-2">
            <PayInvoice invoice={{ invoiceId: clinic.invoiceId, invoiceNumber: clinic.invoiceNumber, amountDue: clinic.amountRwf ?? 0 }} onPaid={onChanged} />
          </div>
        </Notice>
      ) : clinic && clinic.status === 'paid' ? (
        <p className="text-xs text-muted-foreground">{t('clinicInvoicePaid', { number: clinic.invoiceNumber ?? '' })}</p>
      ) : null}
    </div>
  );
}

/** PAY-18, shown with the move / cancel actions. */
export function CancellationRule({ freeDateChangesLeft }: { freeDateChangesLeft?: number }) {
  const t = useT(text);
  return (
    <p className="text-xs text-muted-foreground">
      {t('cancelRule')} {typeof freeDateChangesLeft === 'number' ? t('freeChangesLeft', { count: freeDateChangesLeft }) : null}
    </p>
  );
}
