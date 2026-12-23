'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Smartphone, XCircle } from 'lucide-react';
import api from '@/lib/api/api';
import { apiErrorMessage } from '@/hooks/usePayments';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Notice } from '@/components/dashboard/common';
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

const FAILURE_TEXT: Record<string, string> = {
  declined: 'The payment was declined on the phone.',
  expired: 'The request expired before it was approved. You can try again.',
  insufficient_funds: 'There was not enough money on the mobile money account.',
  not_allowed: 'The operator did not allow this payment. Check the number or call your operator.',
  provider_error: 'The operator could not process the payment. Nothing was charged. Please try again later.',
  amount_mismatch: 'The amount did not match the bill. Staff will check it; please do not pay again yet.',
  other: 'The payment did not go through.',
};

const normalize = (input: string) => {
  const m = /^(?:\+?250|0)?(7\d{8})$/.exec(input.replace(/[\s()-]/g, ''));
  return m ? `+250${m[1]}` : null;
};
const operatorOf = (e164: string): MobileMoneyOperator | null =>
  (Object.keys(PREFIXES) as MobileMoneyOperator[]).find((op) => PREFIXES[op].includes(e164.slice(4, 6))) ?? null;

/** null when the number fits the operator; otherwise a message for the patient. */
export const mobileNumberProblem = (input: string, operator: MobileMoneyOperator): string | null => {
  const e164 = normalize(input);
  if (!e164) return 'Enter a Rwandan mobile number, for example 078 123 4567.';
  const owner = operatorOf(e164);
  if (owner === operator) return null;
  if (owner) return `This is an ${OPERATOR_NAMES[owner]} number. Choose ${OPERATOR_NAMES[owner]}, or enter an ${OPERATOR_NAMES[operator]} number.`;
  return `${OPERATOR_NAMES[operator]} numbers start with ${PREFIXES[operator].map((p) => `0${p}`).join(' or ')}.`;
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
  const [options, setOptions] = useState<PaymentOptions | null>(null);
  const [operator, setOperator] = useState<MobileMoneyOperator | null>(null);
  const [phone, setPhone] = useState('');
  const [phase, setPhase] = useState<Phase>('form');
  const [error, setError] = useState<string | null>(null);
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
          setFailure(FAILURE_TEXT[status.failureReason ?? 'other'] ?? FAILURE_TEXT.other);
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
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.post('/payments/mobile-money', { invoiceId: invoice.invoiceId, operator, phoneNumber: phone });
      const started = res.data?.data as { referenceId: string; payerPhone?: string | null };
      setMasked(started.payerPhone ?? null);
      setPhase('waiting');
      poll(started.referenceId, 0);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not start the payment. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const none = options && !options.mobileMoney?.some((m) => m.available);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pay with mobile money</DialogTitle>
          <DialogDescription>MTN MoMo or Airtel Money. You approve the payment on your phone with your PIN.</DialogDescription>
        </DialogHeader>

        {invoice ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Invoice</p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.invoiceNumber ?? `#${invoice.invoiceId.slice(0, 8)}`}</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">RWF {Math.round(Number(invoice.amountDue)).toLocaleString('en-RW')}</p>
            </div>

            {phase === 'form' ? (
              <>
                {none ? <Notice tone="warning">Mobile money payments are not available yet. Please use another way to pay.</Notice> : null}
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">Operator</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(['mtn_momo', 'airtel_money'] as MobileMoneyOperator[]).map((op) => (
                      <label
                        key={op}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm ${operator === op ? 'border-primary bg-primary/5' : 'border-border'} ${available(op) ? '' : 'cursor-not-allowed opacity-50'}`}
                      >
                        <input type="radio" name="operator" value={op} checked={operator === op} disabled={!available(op)} onChange={() => setOperator(op)} />
                        {OPERATOR_NAMES[op]}
                        {!available(op) && options ? <span className="text-xs text-muted-foreground">(not available)</span> : null}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">Mobile money number</span>
                  <Input inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="078 123 4567" maxLength={16} />
                </label>
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Button className="w-full" onClick={start} disabled={submitting || !operator || !available(operator)}>
                  <Smartphone /> {submitting ? 'Sending the request…' : 'Send payment request'}
                </Button>
              </>
            ) : null}

            {phase === 'waiting' ? (
              <Notice tone="info">
                <span className="block font-medium">Approve the payment on your phone</span>
                <span className="block">
                  {masked ? `A request was sent to ${masked}. ` : ''}
                  Enter your mobile money PIN on the phone to approve it. This page updates by itself.
                </span>
                {slow ? (
                  <span className="mt-2 block">
                    This is taking longer than usual. You can close this window; the invoice shows as paid once the operator confirms it.
                  </span>
                ) : null}
              </Notice>
            ) : null}

            {phase === 'done' ? (
              <Notice tone="success">
                <CheckCircle2 className="mr-1 inline size-4" /> Payment received. Thank you. Your invoice is now paid.
              </Notice>
            ) : null}

            {phase === 'failed' ? (
              <>
                <Notice tone="error">
                  <XCircle className="mr-1 inline size-4" /> {failure}
                </Notice>
                <Button variant="outline" className="w-full" onClick={() => setPhase('form')}>Try again</Button>
              </>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{phase === 'done' ? 'Close' : phase === 'waiting' ? 'Close (keep waiting)' : 'Cancel'}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
