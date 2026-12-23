'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { AuthShell, authInputClass } from '@/components/Auth/AuthShell';
import { requestPasswordReset } from '@/lib/api/password';
import { SmsReset } from '@/components/Auth/SmsReset';
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import { PORTAL } from '@/lib/portal';

export default function ForgotPasswordPage() {
  const t = useT(auth);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  // Patients and sponsors may recover by SMS (PF04); staff portals keep the email link only.
  const [bySms, setBySms] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setState('sending');
    try {
      await requestPasswordReset(email.trim());
      setState('sent');
    } catch (err) {
      setState('idle');
      setError(errorText(err, t('resetEmailFailed')));
    }
  };

  if (bySms) {
    return (
      <AuthShell
        title={t('resetTitle')}
        footer={
          <button type="button" onClick={() => setBySms(false)} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
            <ArrowLeft className="size-4" /> {t('resetByEmail')}
          </button>
        }
      >
        <SmsReset />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={state === 'sent' ? t('checkEmail') : t('resetPasswordTitle')}
      subtitle={state === 'sent' ? undefined : t('resetPasswordIntro')}
      footer={
        <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="size-4" aria-hidden /> {t('backToSignIn')}
        </Link>
      }
    >
      {state === 'sent' ? (
        <div className="rounded-2xl border border-border bg-slate-50 p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><MailCheck className="size-6" /></span>
          <p className="mt-4 text-sm text-slate-600">
            {t('resetEmailSent', { email: email.trim() })}
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="email">{t('email')}</label>
            <input id="email" type="email" required autoComplete="email" placeholder={t('emailPlaceholder')} value={email} onChange={(e) => setEmail(e.target.value)} className={authInputClass} />
          </div>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <Button type="submit" size="lg" disabled={state === 'sending'} className="w-full">
            {state === 'sending' ? t('sending') : t('sendResetLink')}
          </Button>
          {PORTAL === 'app' ? (
            <button type="button" onClick={() => setBySms(true)} className="w-full text-center text-sm font-medium text-brand-700 hover:underline">
              {t('resetBySms')}
            </button>
          ) : null}
        </form>
      )}
    </AuthShell>
  );
}
