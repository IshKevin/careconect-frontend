'use client';

import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import api from '@/lib/api/api';
import { Button } from '@/components/ui/Button';
import { Notice, errorText, formatRwf } from '@/components/dashboard/common';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/payments';
import common from '@/i18n/messages/common';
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

export function DemoPaymentDialog({ invoice, open, onOpenChange, onSuccess }: DemoPaymentDialogProps) {
  const t = useT(text);
  const tc = useT(common);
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
      setError(errorText(requestError, t('demoFailed')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{complete ? t('demoCompleteTitle') : t('demoTitle')}</DialogTitle>
          <DialogDescription>
            {complete
              ? t('demoCompleteDescription') : t('demoDescription')}
          </DialogDescription>
        </DialogHeader>

        {invoice ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('invoice')}</p>
              <p className="mt-1 font-semibold text-slate-900">
                {invoice.invoiceNumber ?? t('invoiceShort', { id: invoice.invoiceId.slice(0, 8) })}
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{formatRwf(invoice.totalAmount)}</p>
            </div>

            {complete ? (
              <Notice tone="success">
                {t('demoRecorded')}
              </Notice>
            ) : (
              <>
                <Notice tone="warning">
                  {t('demoWarning')}
                </Notice>
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Button className="h-11 w-full" onClick={completeDemoPayment} disabled={submitting}>
                  <CreditCard /> {submitting ? t('demoRecording') : t('demoSimulate')}
                </Button>
              </>
            )}
          </div>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="h-11">{complete ? tc('close') : tc('cancel')}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
