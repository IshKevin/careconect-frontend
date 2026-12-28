'use client';

import { useEffect, useState } from 'react';
import { Info, Wallet, Building2, ArrowRightLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Notice, errorText, formatRwf } from '@/components/dashboard/common';
import { useInsurers } from '@/hooks/useCoordination';
import { bookingQuote, payerFields, type BookingQuote, type PayerChoice } from '@/lib/api/billing';
import { serverOrTranslated } from '@/lib/billing';
import { cn } from '@/lib/utils';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/billing';

// BOOK-1..3 and PAY-16/19/21 at booking: "Who pays?" (required), then both fees and who receives each,
// shown before the patient sends the request. Mutuelle patients also see the transfer reminder, and a
// warning when the clinic has no RSSB agreement. Nothing here blocks booking except the payer answer.

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';

export const EMPTY_PAYER: PayerChoice = { payerType: '', insurerId: '', memberNumber: '' };

export function PayerStep({ value, onChange, idPrefix = 'payer' }: { value: PayerChoice; onChange: (next: PayerChoice) => void; idPrefix?: string }) {
  const t = useT(text);
  const insurers = useInsurers();
  // Mutuelle de santé (CBHI) is its own answer; the others are insurers with a member number.
  const list = (insurers.data ?? []).filter((i) => i.scheme !== 'cbhi' && i.active !== false);
  const options = [
    { value: 'private', title: t('payerPrivate'), hint: t('payerPrivateHint') },
    { value: 'insured', title: t('payerInsured'), hint: t('payerInsuredHint') },
    { value: 'mutuelle', title: t('payerMutuelle'), hint: t('payerMutuelleHint') },
  ] as const;
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2 text-sm font-medium text-slate-700">
        {t('whoPays')} <span aria-hidden className="text-rose-600">*</span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-required="true">
        {options.map((o) => (
          <label
            key={o.value}
            className="cursor-pointer rounded-xl border border-input bg-card p-3 transition hover:border-brand-300 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-500/20 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring dark:has-[:checked]:bg-brand-950/40"
          >
            <input
              type="radio"
              name={`${idPrefix}-type`}
              value={o.value}
              checked={value.payerType === o.value}
              onChange={() => onChange({ ...value, payerType: o.value })}
              className="sr-only"
            />
            <span className="block text-sm font-semibold text-foreground">{o.title}</span>
            <span className="block text-xs text-muted-foreground">{o.hint}</span>
          </label>
        ))}
      </div>
      {value.payerType === 'insured' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">{t('insurer')} <span aria-hidden className="text-rose-600">*</span></span>
            <select className={selectClass} value={value.insurerId} onChange={(e) => onChange({ ...value, insurerId: e.target.value })} required>
              <option value="">{t('chooseInsurer')}</option>
              {list.map((i) => (
                <option key={i.insurerId} value={i.insurerId}>{i.name}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">{t('memberNumber')} <span aria-hidden className="text-rose-600">*</span></span>
            <Input className="h-11" value={value.memberNumber} maxLength={60} onChange={(e) => onChange({ ...value, memberNumber: e.target.value })} autoComplete="off" required />
          </label>
        </div>
      ) : null}
    </fieldset>
  );
}

/** Both fees before booking (PAY-16, PAY-21) and, for mutuelle, the transfer reminder (BOOK-3/4). */
export function BookingQuoteBox({ doctorId, serviceId, payer }: { doctorId: string; serviceId?: string; payer: PayerChoice }) {
  const t = useT(text);
  const { lang } = useI18n();
  const [quote, setQuote] = useState<BookingQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fields = payerFields(payer);
  const key = fields && doctorId ? JSON.stringify({ doctorId, serviceId, ...fields }) : null;

  useEffect(() => {
    if (!key || !fields || !doctorId) {
      setQuote(null);
      return;
    }
    let live = true;
    setError(null);
    bookingQuote({ doctorId, serviceId, ...fields })
      .then((q) => live && setQuote(q))
      .catch((e) => live && (setQuote(null), setError(errorText(e, t('quoteFailed')))));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!doctorId) return null;
  if (!fields) return <p className="text-sm text-muted-foreground">{t('choosePayerFirst')}</p>;
  if (error) return <Notice tone="warning">{error}</Notice>;
  if (!quote) return <div className="h-28 animate-pulse rounded-2xl bg-muted" aria-busy="true" />;

  const fee = quote.bookingFee;
  const amount = fee.amountAfterCreditRwf ?? fee.amountRwf;
  const free = amount === 0;
  const basisKey =
    fee.basis === 'first_free' ? 'basisFirstFree' : fee.basis === 'exempt' ? 'basisExempt' : fee.basis === 'draft_free' || fee.basis === 'free' ? 'basisFree' : null;

  return (
    <div className="grid gap-3" aria-live="polite">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-900 dark:bg-brand-950/30">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Wallet className="size-4 text-brand-600" aria-hidden /> {t('bookingFeeTitle')}
            {fee.priceStatus === 'draft' ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">{t('draftPrice')}</span> : null}
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{free ? t('free') : formatRwf(amount)}</p>
          {quote.creditRwf > 0 && !free ? <p className="text-xs text-muted-foreground">{t('creditApplied', { amount: formatRwf(fee.amountRwf - amount) })}</p> : null}
          {basisKey ? <p className="text-xs text-muted-foreground">{t(basisKey)}</p> : null}
          <p className="mt-2 text-xs text-muted-foreground">
            {t('bookingFeeWho', { receiver: fee.receivedBy, hours: fee.paymentDeadlineHours ?? 12 })}
          </p>
          <p className="mt-2 text-sm text-foreground">{serverOrTranslated(lang, fee.wording, t('bookingFeeWording'))}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Building2 className="size-4 text-slate-500" aria-hidden /> {t('consultationFeeTitle')}
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
            {quote.consultationFee.amountRwf != null ? formatRwf(quote.consultationFee.amountRwf) : t('setByClinic')}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{t('consultationFeeWho', { receiver: quote.consultationFee.receivedBy })}</p>
          <p className="mt-2 text-sm text-foreground">{serverOrTranslated(lang, quote.consultationFee.wording, t('consultationFeeWording'))}</p>
        </div>
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Info className="size-3.5" aria-hidden /> {serverOrTranslated(lang, quote.operatorCharges, t('operatorCharges'))} {t('twoPayments')}
      </p>
      {quote.transfer ? (
        <div className="grid gap-2">
          <Notice tone="info">
            <p className="flex items-center gap-1.5 font-medium"><ArrowRightLeft className="size-4" aria-hidden /> {t('transferTitle')}</p>
            <p className="mt-1">{serverOrTranslated(lang, quote.transfer.reminder, t('transferReminder'))}</p>
          </Notice>
          {quote.transfer.mutuelleMayNotPay || quote.transfer.warning ? (
            <Notice tone="warning">
              {serverOrTranslated(lang, quote.transfer.warning, t('noRssbAgreement'))}
            </Notice>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export const payerLabel = (t: (k: keyof typeof text.en) => string, payerType: string | null | undefined) =>
  payerType === 'private' ? t('payerPrivate') : payerType === 'insured' ? t('payerInsured') : payerType === 'mutuelle' ? t('payerMutuelle') : null;

export const cnPill = (tone: 'brand' | 'amber' | 'green' | 'gray') =>
  cn(
    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
    tone === 'brand' && 'bg-brand-50 text-brand-700 ring-brand-600/20',
    tone === 'amber' && 'bg-amber-50 text-amber-700 ring-amber-600/20',
    tone === 'green' && 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    tone === 'gray' && 'bg-slate-50 text-slate-600 ring-slate-500/20',
  );
