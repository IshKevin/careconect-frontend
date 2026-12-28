'use client';

import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, FlaskConical, Landmark, Smartphone, XCircle } from 'lucide-react';
import { AuthShell } from '@/components/Auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Loading, Notice, errorCode, errorText, formatDate, formatRwf } from '@/components/dashboard/common';
import { mobileNumberProblem } from '@/components/payments/MobileMoneyDialog';
import { payLink, payLinkCheckout, payLinkDemo, payLinkMobileMoney, payLinkStatus, type PayLinkView } from '@/lib/api/pay-link';
import type { MobileMoneyOperator } from '@/contracts/generated/payments/payments.v1';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/payLink';
import paymentsText from '@/i18n/messages/payments';

// PAY-7: the page an SMS pay link opens. No sign-in; the server decides which ways to pay are open.
// Card details are typed only on Pesapal's page; mobile money is approved on the payer's own phone.
// There is never a card, PIN or bank-login field here.

const OPERATORS: { key: MobileMoneyOperator; name: string }[] = [
  { key: 'mtn_momo', name: 'MTN MoMo' },
  { key: 'airtel_money', name: 'Airtel Money' },
];
const KIND_KEY = { booking_service_fee: 'kindBooking', consultation: 'kindConsultation', isanomed_service: 'kindService' } as const;
const POLL_MS = 3000;
const POLL_LIMIT = 40;

type Phase = 'choose' | 'waiting' | 'paid' | 'failed';

export default function PayLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const t = useT(text);
  const tp = useT(paymentsText);
  const { lang } = useI18n();
  const [view, setView] = useState<PayLinkView | null>(null);
  const [loadError, setLoadError] = useState<'notFound' | 'other' | null>(null);
  const [phase, setPhase] = useState<Phase>('choose');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [operator, setOperator] = useState<MobileMoneyOperator | null>(null);
  const [phone, setPhone] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    payLink(token)
      .then(setView)
      .catch((err) => setLoadError((err as { response?: { status?: number } })?.response?.status === 404 || errorCode(err) === 'NOT_FOUND' ? 'notFound' : 'other'));
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [token]);

  const poll = (referenceId: string, round = 0) => {
    payLinkStatus(token, referenceId)
      .then((s) => {
        if (s.status === 'completed') setPhase('paid');
        else if (s.status !== 'pending') setPhase('failed');
        else if (round < POLL_LIMIT) timer.current = setTimeout(() => poll(referenceId, round + 1), POLL_MS);
      })
      .catch(() => {
        if (round < POLL_LIMIT) timer.current = setTimeout(() => poll(referenceId, round + 1), POLL_MS);
      });
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorText(err, t('payFailed')));
    } finally {
      setBusy(false);
    }
  };

  const payOnPesapal = () =>
    run(async () => {
      const r = await payLinkCheckout(token);
      window.location.href = r.redirectUrl;
    });

  const payByPhone = () => {
    if (!operator) return setError(t('chooseOperator'));
    const problem = mobileNumberProblem(phone, operator);
    if (problem) return setError(problem);
    return run(async () => {
      const r = await payLinkMobileMoney(token, operator, phone.replace(/[\s()-]/g, ''));
      setPhase('waiting');
      poll(r.referenceId);
    });
  };

  const payDemo = () =>
    run(async () => {
      const r = await payLinkDemo(token);
      setPhase(r.status === 'completed' ? 'paid' : 'failed');
    });

  if (loadError) {
    return (
      <AuthShell title={t(loadError === 'notFound' ? 'notFoundTitle' : 'loadFailedTitle')}>
        <Notice tone="error">{t(loadError === 'notFound' ? 'notFound' : 'loadFailed')}</Notice>
        <Button asChild variant="outline" className="mt-4 h-11"><Link href="/login">{t('signIn')}</Link></Button>
      </AuthShell>
    );
  }
  if (!view) {
    return (
      <AuthShell title={t('title')}>
        <Loading rows={3} />
      </AuthShell>
    );
  }

  const mobileOperators = OPERATORS.filter((o) => view.options.mobileMoney.some((m) => m.operator === o.key && m.available));
  const pending = view.status === 'pending';
  const anyWay = view.options.checkout || mobileOperators.length > 0 || view.options.demo;

  return (
    <AuthShell title={t('title')} subtitle={t(KIND_KEY[view.kind] ?? 'kindConsultation')}>
      <div className="space-y-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl bg-muted/60 p-4 text-sm">
          <dt className="text-muted-foreground">{t('amount')}</dt>
          <dd className="text-lg font-semibold tabular-nums text-foreground">{formatRwf(view.amount.amount)}</dd>
          <dt className="text-muted-foreground">{t('receivedBy')}</dt>
          <dd className="font-medium text-foreground">{view.receivedBy}</dd>
          <dt className="text-muted-foreground">{t('patient')}</dt>
          <dd className="text-foreground">{view.patientName}</dd>
          {view.visitDate ? (
            <>
              <dt className="text-muted-foreground">{t('visitDate')}</dt>
              <dd className="text-foreground">{formatDate(view.visitDate)}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">{t('invoiceNumber')}</dt>
          <dd className="font-mono text-foreground">{view.invoiceNumber}</dd>
          {view.dueAt && pending ? (
            <>
              <dt className="text-muted-foreground">{t('payBy')}</dt>
              <dd className="font-medium text-foreground">{new Date(view.dueAt).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'fr' ? 'fr-RW' : 'rw-RW', { timeZone: 'Africa/Kigali', dateStyle: 'medium', timeStyle: 'short' })}</dd>
            </>
          ) : null}
        </dl>

        {phase === 'paid' || view.status === 'paid' ? (
          <Notice tone="success"><span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4" aria-hidden /> {t('paid')}</span></Notice>
        ) : !pending ? (
          <Notice tone="warning">{t('notPayable')}</Notice>
        ) : view.bankTransfer ? (
          <section className="space-y-3 rounded-2xl border border-border p-4">
            <h2 className="flex items-center gap-2 font-semibold text-foreground"><Landmark className="size-4" aria-hidden /> {t('bankTitle')}</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-muted-foreground">{t('bankName')}</dt><dd>{view.bankTransfer.bankName ?? '—'}</dd>
              <dt className="text-muted-foreground">{t('accountName')}</dt><dd>{view.bankTransfer.accountName ?? '—'}</dd>
              <dt className="text-muted-foreground">{t('accountNumber')}</dt><dd className="font-mono">{view.bankTransfer.accountNumber ?? '—'}</dd>
              {view.bankTransfer.branch ? (<><dt className="text-muted-foreground">{t('branch')}</dt><dd>{view.bankTransfer.branch}</dd></>) : null}
              <dt className="text-muted-foreground">{t('reference')}</dt><dd className="font-mono font-semibold">{view.bankTransfer.reference}</dd>
            </dl>
            <p className="text-sm text-muted-foreground">{t('bankConfirm')}</p>
          </section>
        ) : phase === 'waiting' ? (
          <Notice tone="info">
            <p className="font-medium">{tp('mmApproveTitle')}</p>
            <p role="status">{tp('mmEnterPin')}</p>
          </Notice>
        ) : phase === 'failed' ? (
          <div className="space-y-3">
            <Notice tone="error"><span className="inline-flex items-center gap-2"><XCircle className="size-4" aria-hidden /> {t('failed')}</span></Notice>
            <Button variant="outline" className="h-11" onClick={() => setPhase('choose')}>{t('tryAgain')}</Button>
          </div>
        ) : (
          <section className="space-y-4">
            <h2 className="font-semibold text-foreground">{t('howToPay')}</h2>
            {view.options.checkout ? (
              <Button className="h-11 w-full" onClick={payOnPesapal} disabled={busy}>
                <CreditCard aria-hidden /> {t('payPesapal')}
              </Button>
            ) : null}
            {mobileOperators.length > 0 ? (
              <div className="space-y-3 rounded-2xl border border-border p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-foreground"><Smartphone className="size-4" aria-hidden /> {t('payByPhone')}</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('operator')}>
                  {mobileOperators.map((o) => (
                    <Button key={o.key} type="button" role="radio" aria-checked={operator === o.key} variant={operator === o.key ? 'default' : 'outline'} className="h-11" onClick={() => setOperator(o.key)}>
                      {o.name}
                    </Button>
                  ))}
                </div>
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-foreground">{t('phone')}</span>
                  <Input inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="078 123 4567" className="h-11" />
                </label>
                <Button variant="outline" className="h-11" onClick={payByPhone} disabled={busy}>{t('sendRequest')}</Button>
              </div>
            ) : null}
            {view.options.demo ? (
              <div className="space-y-2">
                <Button variant="outline" className="h-11 w-full" onClick={payDemo} disabled={busy}>
                  <FlaskConical aria-hidden /> {t('payDemo')}
                </Button>
                <p className="text-xs text-muted-foreground">{tp('demoWarning')}</p>
              </div>
            ) : null}
            {!anyWay ? <Notice tone="warning">{t('noWays')}</Notice> : null}
          </section>
        )}

        {error ? <Notice tone="error">{error}</Notice> : null}

        {view.notes.length > 0 ? (
          <section aria-label={t('important')} className="space-y-1.5 border-t border-border pt-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{t('important')}</p>
            {lang !== 'en' ? <p className="text-xs italic">{t('notesEnglish')}</p> : null}
            <ul className="list-disc space-y-1 pl-5">
              {view.notes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </section>
        ) : null}
      </div>
    </AuthShell>
  );
}
