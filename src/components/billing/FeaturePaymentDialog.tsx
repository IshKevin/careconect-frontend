'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Notice, errorText, formatRwf } from '@/components/dashboard/common';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PAYMENT_REQUIRED_EVENT, type PaymentRequiredDetail } from '@/lib/api/api';
import { purchaseFeature, type FeaturePurchase } from '@/lib/api/billing';
import { useFeatureCatalogue } from '@/hooks/usePlatform';
import type { FeatureKey } from '@/types/platform';
import { PayInvoice } from './PayInvoice';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/billing';

// 402 PAYMENT_REQUIRED from any request: the feature has a price. The patient buys one use (an
// IsanoMed invoice), pays it in the ways the server offers, then tries the action again. The amount
// is the one the API returned; nothing is computed here.

export function FeaturePaymentDialog() {
  const t = useT(text);
  const catalogue = useFeatureCatalogue();
  const [need, setNeed] = useState<PaymentRequiredDetail | null>(null);
  const [purchase, setPurchase] = useState<FeaturePurchase | null>(null);
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onNeed = (e: Event) => {
      const detail = (e as CustomEvent<PaymentRequiredDetail>).detail;
      setNeed(detail);
      setPurchase(null);
      setPaid(false);
      setError(null);
    };
    window.addEventListener(PAYMENT_REQUIRED_EVENT, onNeed);
    return () => window.removeEventListener(PAYMENT_REQUIRED_EVENT, onNeed);
  }, []);

  const buy = async () => {
    if (!need) return;
    setBusy(true);
    setError(null);
    try {
      setPurchase(await purchaseFeature(need.feature));
    } catch (err) {
      setError(errorText(err, t('payFailed')));
    } finally {
      setBusy(false);
    }
  };

  const name = need ? catalogue.find(need.feature as FeatureKey)?.name ?? need.feature : '';

  return (
    <Dialog open={Boolean(need)} onOpenChange={(open) => { if (!open) setNeed(null); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('paymentRequiredTitle')}</DialogTitle>
          <DialogDescription>
            <span className="font-medium text-foreground">{name}</span>
            {need ? <> · {t('paymentRequiredText', { amount: formatRwf(need.amountRwf) })}</> : null}
          </DialogDescription>
        </DialogHeader>
        {paid ? (
          <Notice tone="success"><span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4" aria-hidden /> {t('paidTryAgain')}</span></Notice>
        ) : purchase ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{t('purchaseReady', { number: purchase.invoiceNumber, amount: formatRwf(purchase.amountRwf) })}</p>
            <PayInvoice invoice={{ invoiceId: purchase.invoiceId, invoiceNumber: purchase.invoiceNumber, amountDue: purchase.amountRwf }} onPaid={() => setPaid(true)} />
          </div>
        ) : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        <DialogFooter>
          {!purchase && !paid ? <Button className="h-11" onClick={buy} disabled={busy}>{t('buyOneUse')}</Button> : null}
          <Button variant="outline" className="h-11" onClick={() => setNeed(null)}>{t('close')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
