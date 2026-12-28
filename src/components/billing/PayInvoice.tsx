'use client';

import { useEffect, useState } from 'react';
import { CreditCard, Smartphone, FlaskConical } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { errorText } from '@/components/dashboard/common';
import { DemoPaymentDialog } from '@/components/payments/DemoPaymentDialog';
import { MobileMoneyDialog } from '@/components/payments/MobileMoneyDialog';
import { useInitiatePayment } from '@/hooks/usePayments';
import { useAuthHooks } from '@/hooks/useAuth';
import { paymentOptions } from '@/lib/api/billing';
import type { PaymentOptions } from '@/contracts/generated/payments/payments.v1';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/billing';

// Pays one invoice (a booking service fee, a clinic invoice or a paid feature) in the ways this server
// offers: Pesapal's page (card details are typed there, never here), MTN MoMo / Airtel Money approved on
// the payer's phone, or the demo payment where demo payments are switched on.

export interface PayableInvoice { invoiceId: string; invoiceNumber?: string | null; amountDue: number | string }

let cached: Promise<PaymentOptions> | null = null;
const loadOptions = () => (cached ??= paymentOptions().catch((e) => { cached = null; throw e; }));

export function PayInvoice({ invoice, onPaid, size = 'sm' }: { invoice: PayableInvoice; onPaid?: () => void; size?: 'sm' | 'default' }) {
  const t = useT(text);
  const { user } = useAuthHooks();
  const initiate = useInitiatePayment();
  const [options, setOptions] = useState<PaymentOptions | null>(null);
  const [mobile, setMobile] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    loadOptions().then(setOptions).catch(() => setOptions(null));
  }, []);

  const mobileOn = options ? options.mobileMoney.some((m) => m.available) : true;
  const checkoutOn = options ? options.checkout : true;

  const payOnPesapal = () =>
    initiate.mutate(
      { invoiceId: invoice.invoiceId },
      {
        onSuccess: (result) => {
          window.location.href = result.redirectUrl;
        },
        onError: (err) => toast.error(errorText(err, t('payFailed'))),
      },
    );

  return (
    <div className="flex flex-wrap gap-2">
      {checkoutOn ? (
        <Button size={size} className="h-11" onClick={payOnPesapal} disabled={initiate.isPending}>
          <CreditCard aria-hidden /> {t('payPesapal')}
        </Button>
      ) : null}
      {mobileOn ? (
        <Button size={size} variant={checkoutOn ? 'outline' : 'default'} className="h-11" onClick={() => setMobile(true)}>
          <Smartphone aria-hidden /> {t('payMobileMoney')}
        </Button>
      ) : null}
      {options?.demo ? (
        <Button size={size} variant="outline" className="h-11" onClick={() => setDemo(true)}>
          <FlaskConical aria-hidden /> {t('payDemo')}
        </Button>
      ) : null}
      {options && !checkoutOn && !mobileOn && !options.demo ? <p className="text-sm text-muted-foreground">{t('payUnavailable')}</p> : null}
      <MobileMoneyDialog
        invoice={mobile ? invoice : null}
        defaultPhone={user?.phoneNumber}
        open={mobile}
        onOpenChange={setMobile}
        onPaid={() => onPaid?.()}
      />
      <DemoPaymentDialog
        invoice={demo ? { invoiceId: invoice.invoiceId, invoiceNumber: invoice.invoiceNumber ?? null, totalAmount: invoice.amountDue } : null}
        open={demo}
        onOpenChange={setDemo}
        onSuccess={() => onPaid?.()}
      />
    </div>
  );
}
