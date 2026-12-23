'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Smartphone, XCircle } from 'lucide-react';
import api from '@/lib/api/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Notice, errorText, formatRwf } from '@/components/dashboard/common';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import text from '@/i18n/messages/payments';
import common from '@/i18n/messages/common';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { MobileMoneyOperator, PaymentOptions, PaymentStatusResult } from '@/contracts/generated/payments/payments.v1';

// Pay a bill with MTN MoMo or Airtel Money: the patient approves the request on their phone with
// their PIN. The server asks the operator; this dialog only shows what the server says.

export interface MobileMoneyInvoice {
  invoiceId: string;
  invoiceNumber?: string | null;
  amountDue: string | number;
}

const OPERATOR_NAMES: Record<MobileMoneyOperator, string> = { mtn_momo: 'MTN MoMo', airtel_money: 'Airtel Money' };
const PREFIXES: Record<MobileMoneyOperator, string[]> = { mtn_momo: ['78', '79'], airtel_money: ['72', '73'] };

const FAILURE_TEXT: Record<string, keyof typeof text.en> = {
  declined: 'failDeclined',
  expired: 'failExpired',
  insufficient_funds: 'failInsufficientFunds',
  not_allowed: 'failNotAllowed',
  provider_error: 'failProviderError',
  amount_mismatch: 'failAmountMismatch',
  other: 'failOther',
};

const normalize = (input: string) => {
  const m = /^(?:\+?250|0)?(7\d{8})$/.exec(input.replace(/[\s()-]/g, ''));
  return m ? `+250${m[1]}` : null;
};
const operatorOf = (e164: string): MobileMoneyOperator | null =>
  (Object.keys(PREFIXES) as MobileMoneyOperator[]).find((op) => PREFIXES[op].includes(e164.slice(4, 6))) ?? null;

/** null when the number fits the operator; otherwise a message for the patient (in the chosen language). */
export const mobileNumberProblem = (input: string, operator: MobileMoneyOperator): string | null => {
  const e164 = normalize(input);
  if (!e164) return translate(text, 'numberInvalid');
  const owner = operatorOf(e164);
  if (owner === operator) return null;
  if (owner) return translate(text, 'numberOtherOperator', { owner: OPERATOR_NAMES[owner], operator: OPERATOR_NAMES[operator] });
  const [first, second] = PREFIXES[operator].map((p) => `0${p}`);
  return translate(text, 'numberPrefixes', { operator: OPERATOR_NAMES[operator], first, second });
};

const POLL_MS = [3000, 3000, 4000, 5000, 5000, 8000, 10000];

type Phase = 'form' | 'waiting' | 'done' | 'failed';

export function MobileMoneyDialog({
  invoice,
  defaultPhone,
  open,
  onOpenChange,
  onPaid,
}: {
  invoice: MobileMoneyInvoice | null;
  defaultPhone?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPaid: (invoiceId: string, paidAt: string | null) => void;
}) {
  const t = useT(text);
  const tc = useT(common);
  const [options, setOptions] = useState<PaymentOptions | null>(null);
  const [operator, setOperator] = useState<MobileMoneyOperator | null>(null);
  const [phone, setPhone] = useState('');
  const [phase, setPhase] = useState<Phase>('form');
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [masked, setMasked] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => {
    if (!open) {
      stop();
      return;
    }
    setPhase('form');
    setError(null);
    setPhoneError(null);
    setFailure(null);
    setSlow(false);
    const e164 = defaultPhone ? normalize(defaultPhone) : null;
    setPhone(e164 ? `0${e164.slice(4)}` : '');
    setOperator(e164 ? operatorOf(e164) : null);
    api
      .get('/payments/options')
      .then((res) => setOptions(res.data?.data as PaymentOptions))
      .catch(() => setOptions(null));
    return stop;
  }, [open, invoice?.invoiceId, defaultPhone]);

  const available = (op: MobileMoneyOperator) => options?.mobileMoney?.find((m) => m.operator === op)?.available ?? false;

  const poll = (referenceId: string, attempt: number) => {
    timer.current = setTimeout(async () => {
      try {
        const res = await api.get(`/payments/status/${referenceId}`);
        const status = res.data?.data as PaymentStatusResult;
        if (status.status === 'completed') {
          setPhase('done');
          onPaid(status.invoiceId, status.paidAt ?? null);
          return;
        }
        if (status.status !== 'pending') {
          setFailure(t(FAILURE_TEXT[status.failureReason ?? 'other'] ?? 'failOther'));
          setPhase('failed');
          return;
        }
      } catch {
        // A network hiccup: keep checking; the server keeps the attempt.
      }
      if (attempt >= 18) setSlow(true);
      poll(referenceId, attempt + 1);
    }, POLL_MS[Math.min(attempt, POLL_MS.length - 1)]);
  };

  const start = async () => {
    if (!invoice || !operator) return;
    const problem = mobileNumberProblem(phone, operator);
    setPhoneError(problem);
    if (problem) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.post('/payments/mobile-money', { invoiceId: invoice.invoiceId, operator, phoneNumber: phone });
      const started = res.data?.data as { referenceId: string; payerPhone?: string | null };
      setMasked(started.payerPhone ?? null);
      setPhase('waiting');
      poll(started.referenceId, 0);
    } catch (err) {
      setError(errorText(err, t('startFailed')));
    } finally {
      setSubmitting(false);
    }
  };

  const none = options && !options.mobileMoney?.some((m) => m.available);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('mmTitle')}</DialogTitle>
          <DialogDescription>{t('mmDescription')}</DialogDescription>
        </DialogHeader>

        {invoice ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('invoice')}</p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.invoiceNumber ?? t('invoiceShort', { id: invoice.invoiceId.slice(0, 8) })}</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{formatRwf(Math.round(Number(invoice.amountDue)))}</p>
            </div>

            {phase === 'form' ? (
              <>
                {none ? <Notice tone="warning">{t('mmNoneAvailable')}</Notice> : null}
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">{t('mmOperator')}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(['mtn_momo', 'airtel_money'] as MobileMoneyOperator[]).map((op) => (
                      <label
                        key={op}
                        className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm focus-within:ring-2 focus-within:ring-ring ${operator === op ? 'border-primary bg-primary/5' : 'border-border'} ${available(op) ? '' : 'cursor-not-allowed opacity-50'}`}
                      >
                        <input type="radio" name="operator" value={op} checked={operator === op} disabled={!available(op)} onChange={() => setOperator(op)} />
                        {OPERATOR_NAMES[op]}
                        {!available(op) && options ? <span className="text-xs text-muted-foreground">{t('mmNotAvailable')}</span> : null}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="space-y-1.5 text-sm">
                  <label htmlFor="mm-phone" className="font-medium">{t('mmNumber')}</label>
                  <Input
                    id="mm-phone"
                    className="h-11"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); setPhoneError(null); }}
                    placeholder="078 123 4567"
                    maxLength={16}
                    aria-invalid={phoneError ? true : undefined}
                    aria-describedby={phoneError ? 'mm-phone-hint mm-phone-error' : 'mm-phone-hint'}
                  />
                  <p id="mm-phone-hint" className="text-xs text-muted-foreground">{t('mmNumberHint')}</p>
                  {phoneError ? <p id="mm-phone-error" role="alert" className="text-sm text-rose-700">{phoneError}</p> : null}
                </div>
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Button className="h-11 w-full" onClick={start} disabled={submitting || !operator || !available(operator)}>
                  <Smartphone /> {submitting ? t('mmSending') : t('mmSend')}
                </Button>
              </>
            ) : null}

            {phase === 'waiting' ? (
              <Notice tone="info">
                <span className="block font-medium">{t('mmApproveTitle')}</span>
                <span className="block">
                  {masked ? `${t('mmRequestSentTo', { phone: masked })} ` : ''}
                  {t('mmEnterPin')}
                </span>
                {slow ? (
                  <span className="mt-2 block">
                    {t('mmSlow')}
                  </span>
                ) : null}
              </Notice>
            ) : null}

            {phase === 'done' ? (
              <Notice tone="success">
                <CheckCircle2 className="mr-1 inline size-4" aria-hidden /> {t('mmPaid')}
              </Notice>
            ) : null}

            {phase === 'failed' ? (
              <>
                <Notice tone="error">
                  <XCircle className="mr-1 inline size-4" aria-hidden /> {failure}
                </Notice>
                <Button variant="outline" className="h-11 w-full" onClick={() => setPhase('form')}>{tc('retry')}</Button>
              </>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="h-11">{phase === 'done' ? tc('close') : phase === 'waiting' ? t('mmCloseKeepWaiting') : tc('cancel')}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
