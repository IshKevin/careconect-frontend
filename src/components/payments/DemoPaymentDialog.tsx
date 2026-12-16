'use client';

import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import api from '@/lib/api/api';
import { apiErrorMessage } from '@/hooks/usePayments';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/dashboard/common';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface DemoInvoice {
  invoiceId: string;
  invoiceNumber?: string | null;
  totalAmount: string | number;
}

interface DemoPaymentDialogProps {
  invoice: DemoInvoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (result: { invoiceId: string; paidAt: string | null }) => void;
}

const formatAmount = (amount: string | number) =>
  `RWF ${Number(amount).toLocaleString('en-RW', { maximumFractionDigits: 2 })}`;

export function DemoPaymentDialog({ invoice, open, onOpenChange, onSuccess }: DemoPaymentDialogProps) {
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setComplete(false);
      setError(null);
    }
  }, [open, invoice?.invoiceId]);

  const completeDemoPayment = async () => {
    if (!invoice) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await api.post('/payments/demo', { invoiceId: invoice.invoiceId });
      const paidAt = response.data?.data?.paidAt ?? null;
      onSuccess({ invoiceId: invoice.invoiceId, paidAt });
      setComplete(true);
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'Could not complete the demo payment. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{complete ? 'Demo payment complete' : 'Demo payment'}</DialogTitle>
          <DialogDescription>
            {complete
              ? 'This simulated payment has been recorded for your demonstration.'
              : 'Preview the payment experience without contacting a payment provider.'}
          </DialogDescription>
        </DialogHeader>

        {invoice ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Invoice</p>
              <p className="mt-1 font-semibold text-slate-900">
                {invoice.invoiceNumber ?? `#${invoice.invoiceId.slice(0, 8)}`}
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{formatAmount(invoice.totalAmount)}</p>
            </div>

            {complete ? (
              <Notice tone="success">
                Demo payment recorded and invoice marked paid. No money was charged and no payment provider was contacted.
              </Notice>
            ) : (
              <>
                <Notice tone="warning">
                  Demo only — this records a simulated payment and marks the invoice paid. It will not open Pesapal or charge money.
                </Notice>
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Button className="w-full" onClick={completeDemoPayment} disabled={submitting}>
                  <CreditCard /> {submitting ? 'Recording demo payment…' : 'Simulate successful payment'}
                </Button>
              </>
            )}
          </div>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{complete ? 'Close' : 'Cancel'}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
