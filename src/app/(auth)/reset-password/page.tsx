'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { AuthShell, authInputClass } from '@/components/Auth/AuthShell';
import { confirmPasswordReset } from '@/lib/api/password';
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import common from '@/i18n/messages/common';

function ResetPasswordInner() {
  const t = useT(auth);
  const tc = useT(common);
  const token = useSearchParams().get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 8) return setError(t('errPasswordShort'));
    if (password !== confirm) return setError(t('errPasswordMismatch'));
    setState('saving');
    try {
      await confirmPasswordReset(token ?? '', password, confirm);
      setState('done');
    } catch (err) {
      setState('idle');
      setError(errorText(err, t('resetLinkInvalid')));
    }
  };

  if (!token) {
    return (
      <div className="space-y-4">
        <Notice tone="error">{t('linkIncomplete')}</Notice>
        <Button asChild variant="outline" className="w-full"><Link href="/forgot-password">{t('requestNewLink')}</Link></Button>
      </div>
    );
  }

  if (state === 'done') {
    return (
      <div className="space-y-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-6" aria-hidden /></span>
        <p className="text-sm text-slate-600">{t('passwordChanged')}</p>
        <Button asChild size="lg" className="w-full"><Link href="/login">{t('goToSignIn')}</Link></Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="password">{t('newPassword')}</label>
        <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={authInputClass} />
        <p className="mt-1.5 text-xs text-slate-500">{t('atLeast8')}</p>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="confirm">{t('confirmPassword')}</label>
        <input id="confirm" type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={authInputClass} />
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button type="submit" size="lg" disabled={state === 'saving'} className="w-full">
        {state === 'saving' ? tc('saving') : t('changePassword')}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  const t = useT(auth);
  const tc = useT(common);
  return (
    <AuthShell title={t('chooseNewPassword')}>
      <Suspense fallback={<p className="text-sm text-slate-500">{tc('loading')}</p>}>
        <ResetPasswordInner />
      </Suspense>
    </AuthShell>
  );
}
